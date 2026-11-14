/**
 * What the automatic import searches for. Edit freely: each target runs one
 * Creators API search (10 results per page) restricted to items discounted
 * by at least `minSavingPercent`.
 *
 * `category` must be one of the store categories in constants/categories.ts.
 * `searchIndex` values are Amazon's US search indexes.
 */
export interface DealTarget {
  category: string;
  searchIndex: string;
  keywords: string[];
}

export const DEAL_TARGETS: DealTarget[] = [
  { category: 'Electronics', searchIndex: 'Electronics', keywords: ['wireless earbuds', 'bluetooth speaker', 'smart watch', 'portable charger'] },
  { category: 'Computers', searchIndex: 'Computers', keywords: ['laptop', 'monitor', 'mechanical keyboard', 'external ssd'] },
  { category: 'Home & Kitchen', searchIndex: 'HomeAndKitchen', keywords: ['air fryer', 'coffee maker', 'cookware set', 'robot vacuum'] },
  { category: 'Smart Home', searchIndex: 'Electronics', keywords: ['smart plug', 'video doorbell', 'security camera'] },
  { category: 'Sports & Outdoors', searchIndex: 'SportsAndOutdoors', keywords: ['adjustable dumbbells', 'yoga mat', 'camping tent'] },
  { category: 'Beauty & Personal Care', searchIndex: 'Beauty', keywords: ['electric toothbrush', 'hair dryer', 'skin care set'] },
  { category: 'Health & Household', searchIndex: 'HealthPersonalCare', keywords: ['massage gun', 'air purifier', 'vitamins'] },
  { category: 'Toys & Games', searchIndex: 'ToysAndGames', keywords: ['lego', 'board game', 'stem toys'] },
  { category: 'Video Games', searchIndex: 'VideoGames', keywords: ['gaming headset', 'controller', 'nintendo switch game'] },
  { category: 'Tools & Home Improvement', searchIndex: 'ToolsAndHomeImprovement', keywords: ['cordless drill', 'tool set', 'led light bulbs'] },
  { category: 'Pet Supplies', searchIndex: 'PetSupplies', keywords: ['dog bed', 'cat litter', 'pet camera'] },
  { category: 'Office Products', searchIndex: 'OfficeProducts', keywords: ['office chair', 'standing desk', 'label maker'] },
];

/** Defaults for a sync run; all overridable from the CLI or env. */
export const SYNC_DEFAULTS = {
  /** Only import items at least this much off the list price. */
  minDiscount: Number(process.env.DEALS_MIN_DISCOUNT) || 20,
  /** Result pages to read per keyword (10 items each, Amazon caps at 10). */
  pagesPerKeyword: Number(process.env.DEALS_PAGES_PER_KEYWORD) || 1,
  /** Auto-imported products not seen in a search or refresh for this long are hidden. */
  staleAfterHours: 24,
};
