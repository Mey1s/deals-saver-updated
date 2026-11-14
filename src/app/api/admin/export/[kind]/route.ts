import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import NewsletterModel from '@/lib/db/models/newsletter';
import AuditLogModel from '@/lib/db/models/auditLog';
import { adminRoute, HttpError } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';
import { toCsv } from '@/lib/admin/csv';
import { buildAdminProductQuery, parseAdminProductFilters } from '@/lib/admin/queries';

const MAX_ROWS = 20_000;

/** CSV downloads: /api/admin/export/products (respects the table filters), /subscribers, /activity. */
export const GET = adminRoute<{ kind: string }>(
  async ({ admin, ip, params, request }) => {
    await connectDB();
    let csv: string;
    let count: number;

    if (params.kind === 'products') {
      const filters = parseAdminProductFilters(Object.fromEntries(request.nextUrl.searchParams));
      const docs = await ProductModel.find(buildAdminProductQuery(filters)).sort({ createdAt: -1 }).limit(MAX_ROWS).lean();
      count = docs.length;
      csv = toCsv(
        ['asin', 'title', 'category', 'price', 'originalPrice', 'discount', 'status', 'source', 'affiliateLink', 'imageUrls', 'priceUpdatedAt', 'createdAt'],
        docs.map((d) => [
          d.asin, d.title, d.category, d.price, d.originalPrice, d.discount,
          d.isActive === false ? 'hidden' : 'live', d.source ?? 'manual', d.affiliateLink, d.imageUrls, d.priceUpdatedAt, d.createdAt,
        ])
      );
    } else if (params.kind === 'subscribers') {
      const docs = await NewsletterModel.find({}).select('email createdAt').sort({ createdAt: -1 }).limit(MAX_ROWS).lean();
      count = docs.length;
      csv = toCsv(['email', 'subscribedAt'], docs.map((d) => [d.email, d.createdAt]));
    } else if (params.kind === 'activity') {
      const docs = await AuditLogModel.find({}).sort({ createdAt: -1 }).limit(MAX_ROWS).lean();
      count = docs.length;
      csv = toCsv(
        ['time', 'actor', 'action', 'target', 'ip', 'details'],
        docs.map((d) => [d.createdAt, d.actor, d.action, d.target, d.ip, d.details ? JSON.stringify(d.details) : ''])
      );
    } else {
      throw new HttpError(404, 'Unknown export');
    }

    await audit({ actor: admin.email, action: 'export.downloaded', target: params.kind, details: { rows: count }, ip });
    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${params.kind}-${stamp}.csv"`,
      },
    });
  },
  { limit: 10 }
);
