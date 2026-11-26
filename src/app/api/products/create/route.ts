import { timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { requireAdmin } from '@/lib/auth/guards';
import { audit } from '@/lib/admin/audit';
import { isSameOrigin, NO_STORE } from '@/lib/admin/api';
import { clientIp } from '@/lib/rateLimit';
import { ASIN_PATTERN, parseHttpUrl, validateProductFields, ValidationError } from '@/lib/products/validate';
import { recordPrices } from '@/lib/products/priceHistory';

/** Hosts we are willing to contact when expanding short affiliate links (prevents SSRF). */
const RESOLVABLE_HOSTS = new Set(['amzn.to', 'a.co', 'amzn.eu', 'amzn.asia']);

function isAuthorizedByApiKey(request: NextRequest): boolean {
  const expected = process.env.API_KEY;
  const header = request.headers.get('authorization');
  if (!expected || expected.length < 24 || !header?.startsWith('Bearer ')) return false;
  const provided = Buffer.from(header.slice(7));
  const target = Buffer.from(expected);
  return provided.length === target.length && timingSafeEqual(provided, target);
}

function extractAsin(url: string): string | null {
  const upper = url.toUpperCase();
  const patterns = [
    /\/DP\/([A-Z0-9]{10})(?:[/?#]|$)/,
    /\/GP\/PRODUCT\/([A-Z0-9]{10})(?:[/?#]|$)/,
    /\/PRODUCT\/([A-Z0-9]{10})(?:[/?#]|$)/,
    /[?&#]ASIN=([A-Z0-9]{10})(?:[&#]|$)/,
  ];
  for (const pattern of patterns) {
    const match = upper.match(pattern);
    if (match) return match[1];
  }
  return null;
}

/** Follow redirects of an Amazon short link (amzn.to, a.co) to find the product URL. */
async function resolveShortLink(url: URL): Promise<string | null> {
  if (!RESOLVABLE_HOSTS.has(url.hostname)) return null;
  try {
    const response = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(5000) });
    return response.url;
  } catch {
    return null;
  }
}

function reply(message: string, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ message, ...extra }, { status, headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  const viaApiKey = isAuthorizedByApiKey(request);
  const admin = viaApiKey ? null : await requireAdmin();
  if (!viaApiKey && !admin?.ok) return reply('Unauthorized', 401);
  // Cookie-authenticated requests must come from the admin UI itself (CSRF).
  if (!viaApiKey && !isSameOrigin(request)) return reply('Invalid request origin', 403);
  const actor = admin?.ok ? admin.email : 'api-key';

  const data = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!data || typeof data !== 'object') return reply('Invalid JSON payload', 400);

  let fields;
  try {
    fields = validateProductFields(data);
  } catch (error) {
    if (error instanceof ValidationError) return reply(error.message, 400);
    throw error;
  }

  let asin = typeof data.asin === 'string' ? data.asin.trim().toUpperCase() : '';
  if (!ASIN_PATTERN.test(asin)) {
    const link = parseHttpUrl(fields.affiliateLink)!;
    asin = extractAsin(link.href) ?? extractAsin((await resolveShortLink(link)) ?? '') ?? '';
  }
  if (!ASIN_PATTERN.test(asin)) {
    return reply('Could not determine the product ASIN from the affiliate link', 400);
  }

  try {
    await connectDB();
    if (await ProductModel.exists({ asin })) {
      return reply('A product with this ASIN already exists', 409);
    }

    const product = await ProductModel.create({
      uniqueId: asin,
      asin,
      ...fields,
      source: 'manual',
      priceUpdatedAt: new Date(),
    });

    await recordPrices([{ asin, price: fields.price, originalPrice: fields.originalPrice }]);
    await audit({ actor, action: 'product.created', target: asin, details: { title: fields.title }, ip: clientIp(request) });
    revalidatePath('/', 'layout');
    return reply('Product created successfully', 201, { product });
  } catch (error) {
    console.error('[products/create] failed:', error instanceof Error ? error.message : error);
    return reply('Failed to create product', 500);
  }
}
