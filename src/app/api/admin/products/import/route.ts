import { revalidatePath } from 'next/cache';
import { adminRoute, HttpError, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';
import { importAsins } from '@/lib/admin/amazon';
import { normalizeCategory, parseAsinList } from '@/lib/products/validate';

export const maxDuration = 120;

/** Import specific products from Amazon by ASIN or product URL (max 30 per request). */
export const POST = adminRoute(
  async ({ admin, ip, body }) => {
    const asins = parseAsinList(body.asins, 30);
    if (asins.length === 0) throw new HttpError(400, 'Paste at least one ASIN or Amazon product link');
    const category = body.category ? normalizeCategory(body.category) : undefined;

    let result;
    try {
      result = await importAsins(asins, { pin: body.pin !== false, category });
    } catch (error) {
      throw new HttpError(502, error instanceof Error ? error.message : 'Amazon request failed');
    }

    await audit({
      actor: admin.email,
      action: 'product.imported',
      details: { imported: result.imported, updated: result.updated, failed: result.failed.length },
      ip,
    });
    if (result.imported.length + result.updated.length > 0) revalidatePath('/', 'layout');
    return json(result);
  },
  { limit: 10 }
);
