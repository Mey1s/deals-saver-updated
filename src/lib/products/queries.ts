/**
 * Server-side product queries. Every page and API route reads products
 * through this module, so filtering, projection and serialization are
 * defined once.
 *
 * Read helpers never throw: if the database is unreachable they log and
 * return empty results so pages degrade to an empty state instead of a 500
 * (and `next build` does not fail when the DB is offline).
 */
import type { FilterQuery, SortOrder } from 'mongoose';
import connectDB from '@/lib/db/connect';
import ProductModel, { type IProduct } from '@/lib/db/models/product';
import { CATEGORIES } from '@/constants/categories';
import { escapeRegex, PAGE_SIZE, type ProductFilters, type SortOption } from './filters';

const CARD_FIELDS = 'title price originalPrice discount imageUrls asin category affiliateLink createdAt priceUpdatedAt';
/** Products the sync has marked unavailable stay in the DB but are hidden from the store. */
const VISIBLE = { isActive: { $ne: false } } as const;
const DETAIL_FIELDS = `${CARD_FIELDS} description editorNote videoUrls`;

const SORTS: Record<SortOption, Record<string, SortOrder>> = {
  newest: { createdAt: -1, _id: -1 },
  'discount-desc': { discount: -1, createdAt: -1 },
  'price-asc': { price: 1, _id: 1 },
  'price-desc': { price: -1, _id: 1 },
};

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface CategoryStat {
  name: string;
  count: number;
  icon: string;
  maxDiscount: number;
}

export interface StoreStats {
  totalDeals: number;
  averageDiscount: number;
  maxDiscount: number;
  categoryCount: number;
}

/** Convert a lean Mongo document into JSON-safe props for React. */
function serialize<T = IProduct>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

async function safely<T>(label: string, fallback: T, run: () => Promise<T>): Promise<T> {
  try {
    await connectDB();
    return await run();
  } catch (error) {
    console.error(`[products] ${label} failed:`, error instanceof Error ? error.message : error);
    return fallback;
  }
}

function buildQuery(filters: Pick<ProductFilters, 'category' | 'search' | 'minDiscount'>): FilterQuery<IProduct> {
  const query: FilterQuery<IProduct> = { ...VISIBLE };
  if (filters.category) query.category = filters.category;
  if (filters.minDiscount > 0) query.discount = { $gte: filters.minDiscount };
  if (filters.search) {
    const pattern = new RegExp(escapeRegex(filters.search), 'i');
    query.$or = [{ title: pattern }, { category: pattern }, { asin: pattern }];
  }
  return query;
}

export async function listProducts(
  filters: ProductFilters,
  limit: number = PAGE_SIZE
): Promise<{ products: IProduct[]; pagination: Pagination }> {
  const empty = {
    products: [],
    pagination: { page: 1, limit, total: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false },
  };

  return safely('listProducts', empty, async () => {
    const query = buildQuery(filters);
    const total = await ProductModel.countDocuments(query).maxTimeMS(5000);
    const totalPages = Math.ceil(total / limit);
    const page = Math.min(filters.page, Math.max(totalPages, 1));

    const docs = await ProductModel.find(query)
      .select(CARD_FIELDS)
      .sort(SORTS[filters.sortBy])
      .skip((page - 1) * limit)
      .limit(limit)
      .maxTimeMS(5000)
      .lean();

    return {
      products: serialize<IProduct[]>(docs),
      pagination: { page, limit, total, totalPages, hasNextPage: page < totalPages, hasPrevPage: page > 1 },
    };
  });
}

export async function getProductByAsin(asin: string): Promise<IProduct | null> {
  return safely('getProductByAsin', null, async () => {
    const doc = await ProductModel.findOne({ asin, ...VISIBLE }).select(DETAIL_FIELDS).lean();
    return doc ? serialize(doc) : null;
  });
}

export async function getRelatedProducts(product: IProduct, limit = 4): Promise<IProduct[]> {
  return safely('getRelatedProducts', [], async () => {
    const docs = await ProductModel.find({ ...VISIBLE, category: product.category, asin: { $ne: product.asin } })
      .select(CARD_FIELDS)
      .sort({ discount: -1 })
      .limit(limit)
      .lean();
    return serialize<IProduct[]>(docs);
  });
}

export async function getTopDeals(limit: number): Promise<IProduct[]> {
  return safely('getTopDeals', [], async () => {
    const docs = await ProductModel.find({ ...VISIBLE, discount: { $gt: 0 } })
      .select(DETAIL_FIELDS)
      .sort(SORTS['discount-desc'])
      .limit(limit)
      .lean();
    return serialize<IProduct[]>(docs);
  });
}

export async function getNewestProducts(limit: number): Promise<IProduct[]> {
  return safely('getNewestProducts', [], async () => {
    const docs = await ProductModel.find(VISIBLE).select(CARD_FIELDS).sort(SORTS.newest).limit(limit).lean();
    return serialize<IProduct[]>(docs);
  });
}

export async function getCategoryStats(): Promise<CategoryStat[]> {
  return safely('getCategoryStats', [], async () => {
    const rows: { _id: string | null; count: number; maxDiscount: number }[] = await ProductModel.aggregate([
      { $match: VISIBLE },
      { $group: { _id: '$category', count: { $sum: 1 }, maxDiscount: { $max: '$discount' } } },
      { $sort: { count: -1, _id: 1 } },
    ]);
    return rows.map((row) => {
      const name = row._id || 'Other';
      const match = CATEGORIES.find((c) => c.name.toLowerCase() === name.toLowerCase());
      return { name, count: row.count, maxDiscount: row.maxDiscount ?? 0, icon: match?.icon ?? 'TagIcon' };
    });
  });
}

export async function getStoreStats(): Promise<StoreStats> {
  const empty = { totalDeals: 0, averageDiscount: 0, maxDiscount: 0, categoryCount: 0 };
  return safely('getStoreStats', empty, async () => {
    const [row] = await ProductModel.aggregate([
      { $match: VISIBLE },
      {
        $group: {
          _id: null,
          totalDeals: { $sum: 1 },
          averageDiscount: { $avg: '$discount' },
          maxDiscount: { $max: '$discount' },
          categories: { $addToSet: '$category' },
        },
      },
    ]);
    if (!row) return empty;
    return {
      totalDeals: row.totalDeals,
      averageDiscount: Math.round(row.averageDiscount ?? 0),
      maxDiscount: row.maxDiscount ?? 0,
      categoryCount: row.categories.length,
    };
  });
}

export async function getCategoryNames(): Promise<string[]> {
  return safely('getCategoryNames', [], async () => {
    const names: string[] = await ProductModel.distinct('category', VISIBLE);
    return names.filter(Boolean).sort((a, b) => a.localeCompare(b));
  });
}

export async function getAutocompleteSuggestions(term: string, limit = 6) {
  return safely('getAutocompleteSuggestions', [], async () => {
    const pattern = new RegExp(escapeRegex(term), 'i');
    const docs = await ProductModel.find({ ...VISIBLE, $or: [{ title: pattern }, { asin: pattern }] })
      .select('title asin imageUrls price discount')
      .limit(limit)
      .lean();
    return docs.map((doc) => ({
      asin: doc.asin,
      title: doc.title,
      image: doc.imageUrls?.[0] ?? null,
      price: doc.price,
      discount: doc.discount,
    }));
  });
}

export async function getAllProductSlugs(): Promise<{ asin: string; title: string; updatedAt?: string }[]> {
  return safely('getAllProductSlugs', [], async () => {
    const docs = await ProductModel.find(VISIBLE).select('asin title updatedAt').sort({ updatedAt: -1 }).limit(5000).lean();
    return serialize(docs);
  });
}
