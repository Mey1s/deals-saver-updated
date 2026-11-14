/**
 * Product listing filters, shared by the /products page, the products API,
 * and the client-side filter UI so URL parsing and validation live in one place.
 */

export const SORT_OPTIONS = ['newest', 'discount-desc', 'price-asc', 'price-desc'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const DISCOUNT_STEPS = [0, 10, 20, 30, 50] as const;

export const PAGE_SIZE = 12;
const MAX_PAGE = 1000;
const MAX_SEARCH_LENGTH = 100;
const MAX_CATEGORY_LENGTH = 80;

export interface ProductFilters {
  category?: string;
  search?: string;
  minDiscount: number;
  sortBy: SortOption;
  page: number;
}

type RawParams = Record<string, string | string[] | undefined> | URLSearchParams;

function readParam(params: RawParams, key: string): string | undefined {
  const value = params instanceof URLSearchParams ? params.get(key) : params[key];
  const single = Array.isArray(value) ? value[0] : value;
  const trimmed = single?.trim();
  return trimmed ? trimmed : undefined;
}

function clampInt(value: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

/** Parse and validate untrusted query params into safe, typed filters. */
export function parseProductFilters(params: RawParams): ProductFilters {
  const sortParam = readParam(params, 'sortBy');
  return {
    category: readParam(params, 'category')?.slice(0, MAX_CATEGORY_LENGTH),
    search: readParam(params, 'search')?.slice(0, MAX_SEARCH_LENGTH),
    minDiscount: clampInt(readParam(params, 'minDiscount'), 0, 0, 100),
    sortBy: SORT_OPTIONS.includes(sortParam as SortOption) ? (sortParam as SortOption) : 'newest',
    page: clampInt(readParam(params, 'page'), 1, 1, MAX_PAGE),
  };
}

/**
 * Build a /products URL from the current filters plus overrides.
 * Changing any filter resets pagination unless `page` is explicitly given.
 */
export function buildProductsHref(
  current: Partial<ProductFilters>,
  overrides: Partial<Record<keyof ProductFilters, string | number | undefined>> = {}
): string {
  const merged = { ...current, page: undefined, ...overrides };
  const params = new URLSearchParams();
  if (merged.search) params.set('search', String(merged.search));
  if (merged.category) params.set('category', String(merged.category));
  if (merged.minDiscount && Number(merged.minDiscount) > 0) params.set('minDiscount', String(merged.minDiscount));
  if (merged.sortBy && merged.sortBy !== 'newest') params.set('sortBy', String(merged.sortBy));
  if (merged.page && Number(merged.page) > 1) params.set('page', String(merged.page));
  const query = params.toString();
  return query ? `/products?${query}` : '/products';
}

export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
