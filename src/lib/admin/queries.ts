/**
 * Read queries for the admin dashboard. Unlike lib/products/queries these
 * include hidden products and never filter by visibility.
 */
import type { FilterQuery, SortOrder } from 'mongoose';
import connectDB from '@/lib/db/connect';
import ProductModel, { type ProductRecord } from '@/lib/db/models/product';
import NewsletterModel from '@/lib/db/models/newsletter';
import UserModel from '@/lib/db/models/user';
import AuditLogModel, { type AuditLogRecord } from '@/lib/db/models/auditLog';
import { escapeRegex } from '@/lib/products/filters';
import { SYNC_DEFAULTS } from '@/lib/amazon/dealTargets';

const toJSON = <T>(value: unknown) => JSON.parse(JSON.stringify(value)) as T;
const STALE_MS = SYNC_DEFAULTS.staleAfterHours * 3_600_000;

export const ADMIN_PAGE_SIZE = 25;
export const ADMIN_SORTS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  'discount-desc': { discount: -1, _id: 1 },
  'price-desc': { price: -1, _id: 1 },
  'price-asc': { price: 1, _id: 1 },
  stale: { priceUpdatedAt: 1, _id: 1 },
  title: { title: 1, _id: 1 },
} satisfies Record<string, Record<string, SortOrder>>;
export type AdminSort = keyof typeof ADMIN_SORTS;

export interface AdminProductFilters {
  q: string;
  status: 'all' | 'live' | 'hidden' | 'stale';
  source: 'all' | 'manual' | 'amazon';
  category: string;
  sort: AdminSort;
  page: number;
}

type Raw = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';

export function parseAdminProductFilters(params: Raw): AdminProductFilters {
  const status = one(params.status);
  const source = one(params.source);
  const sort = one(params.sort);
  return {
    q: one(params.q).trim().slice(0, 100),
    status: (['live', 'hidden', 'stale'] as const).find((s) => s === status) ?? 'all',
    source: (['manual', 'amazon'] as const).find((s) => s === source) ?? 'all',
    category: one(params.category).slice(0, 80),
    sort: sort in ADMIN_SORTS ? (sort as AdminSort) : 'newest',
    page: Math.max(1, Math.min(10_000, Number.parseInt(one(params.page), 10) || 1)),
  };
}

export function buildAdminProductQuery(filters: Omit<AdminProductFilters, 'sort' | 'page'>): FilterQuery<ProductRecord> {
  const query: FilterQuery<ProductRecord> = {};
  if (filters.status === 'live') query.isActive = { $ne: false };
  if (filters.status === 'hidden') query.isActive = false;
  if (filters.status === 'stale') {
    query.isActive = { $ne: false };
    query.$or = [{ priceUpdatedAt: { $lt: new Date(Date.now() - STALE_MS) } }, { priceUpdatedAt: { $exists: false } }];
  }
  if (filters.source !== 'all') query.source = filters.source;
  if (filters.category) query.category = filters.category;
  if (filters.q) {
    const pattern = new RegExp(escapeRegex(filters.q), 'i');
    const search = [{ title: pattern }, { asin: pattern }, { category: pattern }];
    query.$and = [...(query.$or ? [{ $or: query.$or }] : []), { $or: search }];
    delete query.$or;
  }
  return query;
}

export interface AdminProductRow {
  _id: string;
  asin: string;
  title: string;
  category: string;
  price: number;
  originalPrice?: number;
  discount: number;
  imageUrls: string[];
  source?: 'manual' | 'amazon';
  isActive?: boolean;
  priceUpdatedAt?: string;
  createdAt?: string;
}

export async function listAdminProducts(filters: AdminProductFilters) {
  await connectDB();
  const query = buildAdminProductQuery(filters);
  const total = await ProductModel.countDocuments(query).maxTimeMS(5000);
  const totalPages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const docs = await ProductModel.find(query)
    .select('asin title category price originalPrice discount imageUrls source isActive priceUpdatedAt createdAt')
    .sort(ADMIN_SORTS[filters.sort])
    .skip((page - 1) * ADMIN_PAGE_SIZE)
    .limit(ADMIN_PAGE_SIZE)
    .maxTimeMS(5000)
    .lean();
  return { products: toJSON<AdminProductRow[]>(docs), total, page, totalPages };
}

export async function getAdminProduct(asin: string) {
  await connectDB();
  const doc = await ProductModel.findOne({ asin }).lean();
  return doc ? toJSON<ProductRecord & { _id: string; createdAt: string; updatedAt: string; priceUpdatedAt?: string }>(doc) : null;
}

export async function getAllCategoriesInUse(): Promise<string[]> {
  await connectDB();
  const names: string[] = await ProductModel.distinct('category');
  return names.filter(Boolean).sort((a, b) => a.localeCompare(b));
}

export interface Overview {
  total: number;
  live: number;
  hidden: number;
  manual: number;
  amazon: number;
  stale: number;
  missingImages: number;
  addedThisWeek: number;
  averageDiscount: number;
  subscribers: number;
  subscribersThisWeek: number;
  admins: number;
  failedLogins24h: number;
  /** Products added per day, last 14 days (oldest first). */
  daily: { date: string; count: number }[];
}

export async function getOverview(): Promise<Overview> {
  await connectDB();
  const now = Date.now();
  const weekAgo = new Date(now - 7 * 86_400_000);
  const twoWeeksAgo = new Date(now - 13 * 86_400_000);
  twoWeeksAgo.setUTCHours(0, 0, 0, 0);

  const [facets, subscribers, subscribersThisWeek, admins, failedLogins24h, dailyRows] = await Promise.all([
    ProductModel.aggregate([
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                live: { $sum: { $cond: [{ $ne: ['$isActive', false] }, 1, 0] } },
                manual: { $sum: { $cond: [{ $eq: ['$source', 'amazon'] }, 0, 1] } },
                missingImages: { $sum: { $cond: [{ $eq: [{ $size: { $ifNull: ['$imageUrls', []] } }, 0] }, 1, 0] } },
                addedThisWeek: { $sum: { $cond: [{ $gte: ['$createdAt', weekAgo] }, 1, 0] } },
                averageDiscount: { $avg: { $cond: [{ $ne: ['$isActive', false] }, '$discount', null] } },
                stale: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $ne: ['$isActive', false] },
                          { $lt: [{ $ifNull: ['$priceUpdatedAt', new Date(0)] }, new Date(now - STALE_MS)] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
          ],
        },
      },
    ]),
    NewsletterModel.countDocuments({}),
    NewsletterModel.countDocuments({ createdAt: { $gte: weekAgo } }),
    UserModel.countDocuments({ role: 'admin' }),
    AuditLogModel.countDocuments({ action: 'auth.login_failed', createdAt: { $gte: new Date(now - 86_400_000) } }),
    ProductModel.aggregate<{ _id: string; count: number }>([
      { $match: { createdAt: { $gte: twoWeeksAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    ]),
  ]);

  const t = facets[0]?.totals[0] ?? {};
  const byDay = new Map(dailyRows.map((row) => [row._id, row.count]));
  const daily = Array.from({ length: 14 }, (_, i) => {
    const date = new Date(twoWeeksAgo.getTime() + i * 86_400_000).toISOString().slice(0, 10);
    return { date, count: byDay.get(date) ?? 0 };
  });

  return {
    total: t.total ?? 0,
    live: t.live ?? 0,
    hidden: (t.total ?? 0) - (t.live ?? 0),
    manual: t.manual ?? 0,
    amazon: (t.total ?? 0) - (t.manual ?? 0),
    stale: t.stale ?? 0,
    missingImages: t.missingImages ?? 0,
    addedThisWeek: t.addedThisWeek ?? 0,
    averageDiscount: Math.round(t.averageDiscount ?? 0),
    subscribers,
    subscribersThisWeek,
    admins,
    failedLogins24h,
    daily,
  };
}

export async function listSubscribers(q: string, page: number) {
  await connectDB();
  const query = q ? { email: new RegExp(escapeRegex(q), 'i') } : {};
  const total = await NewsletterModel.countDocuments(query);
  const totalPages = Math.max(1, Math.ceil(total / 50));
  const current = Math.min(page, totalPages);
  const docs = await NewsletterModel.find(query)
    .select('email createdAt')
    .sort({ createdAt: -1 })
    .skip((current - 1) * 50)
    .limit(50)
    .lean();
  return { subscribers: toJSON<{ _id: string; email: string; createdAt: string }[]>(docs), total, page: current, totalPages };
}

export async function listAdmins() {
  await connectDB();
  const docs = await UserModel.find({ role: 'admin' }).select('email name createdAt lastLoginAt').sort({ createdAt: 1 }).lean();
  return toJSON<{ _id: string; email: string; name: string; createdAt: string; lastLoginAt?: string }[]>(docs);
}

export type AuditRow = Omit<AuditLogRecord, 'createdAt'> & { _id: string; createdAt: string };

export async function listAudit(opts: { action?: string; actor?: string; page?: number; limit?: number } = {}) {
  await connectDB();
  const limit = opts.limit ?? 50;
  const query: FilterQuery<AuditLogRecord> = {};
  if (opts.action) query.action = opts.action.endsWith('.') ? new RegExp(`^${escapeRegex(opts.action)}`) : opts.action;
  if (opts.actor) query.actor = opts.actor;
  const total = await AuditLogModel.countDocuments(query);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(Math.max(1, opts.page ?? 1), totalPages);
  const docs = await AuditLogModel.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();
  return { entries: toJSON<AuditRow[]>(docs), total, page, totalPages };
}
