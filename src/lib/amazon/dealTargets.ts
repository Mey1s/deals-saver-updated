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
  { category: 'Electronics', searchIndex: 'Electronics', keywords: ['wireless earbuds', 'noise cancelling headphones', 'bluetooth speaker', 'smart watch', 'portable charger', 'tablet', 'streaming device', 'soundbar', 'dash cam', 'action camera'] },
  { category: 'Cell Phones & Accessories', searchIndex: 'Electronics', keywords: ['iphone case', 'wireless charger', 'phone tripod', 'usb c charger', 'screen protector'] },
  { category: 'Computers', searchIndex: 'Computers', keywords: ['laptop', 'monitor', 'mechanical keyboard', 'gaming mouse', 'external ssd', 'usb c hub', 'webcam', 'wifi router', 'microsd card'] },
  { category: 'Home & Kitchen', searchIndex: 'HomeAndKitchen', keywords: ['air fryer', 'coffee maker', 'espresso machine', 'cookware set', 'knife set', 'robot vacuum', 'blender', 'bedding set', 'pillow', 'storage organizer'] },
  { category: 'Appliances', searchIndex: 'Appliances', keywords: ['mini fridge', 'portable ice maker', 'dehumidifier', 'washing machine'] },
  { category: 'Smart Home', searchIndex: 'Electronics', keywords: ['smart plug', 'video doorbell', 'security camera', 'smart bulb', 'smart thermostat', 'smart lock'] },
  { category: 'Sports & Outdoors', searchIndex: 'SportsAndOutdoors', keywords: ['adjustable dumbbells', 'yoga mat', 'camping tent', 'resistance bands', 'water bottle', 'hiking backpack', 'bike accessories'] },
  { category: 'Beauty & Personal Care', searchIndex: 'Beauty', keywords: ['electric toothbrush', 'hair dryer', 'hair straightener', 'skin care set', 'electric shaver', 'perfume', 'makeup'] },
  { category: 'Health & Household', searchIndex: 'HealthPersonalCare', keywords: ['massage gun', 'air purifier', 'vitamins', 'protein powder', 'humidifier', 'laundry detergent'] },
  { category: 'Clothing, Shoes & Jewelry', searchIndex: 'Fashion', keywords: ['running shoes', 'sneakers', 'mens jacket', 'womens dress', 'watch', 'sunglasses', 'backpack'] },
  { category: 'Luggage & Travel Gear', searchIndex: 'Luggage', keywords: ['carry on luggage', 'travel backpack', 'packing cubes'] },
  { category: 'Baby', searchIndex: 'Baby', keywords: ['baby monitor', 'stroller', 'diapers', 'car seat'] },
  { category: 'Toys & Games', searchIndex: 'ToysAndGames', keywords: ['lego', 'board game', 'stem toys', 'remote control car', 'puzzle', 'dolls'] },
  { category: 'Video Games', searchIndex: 'VideoGames', keywords: ['gaming headset', 'controller', 'nintendo switch game', 'ps5 game', 'gaming chair'] },
  { category: 'Tools & Home Improvement', searchIndex: 'ToolsAndHomeImprovement', keywords: ['cordless drill', 'tool set', 'led light bulbs', 'impact driver', 'shop vac', 'ceiling fan'] },
  { category: 'Patio, Lawn & Garden', searchIndex: 'LawnAndGarden', keywords: ['outdoor string lights', 'garden hose', 'grill', 'solar lights', 'patio furniture'] },
  { category: 'Automotive Parts & Accessories', searchIndex: 'Automotive', keywords: ['car vacuum', 'tire inflator', 'jump starter', 'car phone mount'] },
  { category: 'Pet Supplies', searchIndex: 'PetSupplies', keywords: ['dog bed', 'cat litter', 'pet camera', 'dog toys', 'cat tree', 'pet food'] },
  { category: 'Office Products', searchIndex: 'OfficeProducts', keywords: ['office chair', 'standing desk', 'label maker', 'printer', 'desk organizer'] },
  { category: 'Musical Instruments', searchIndex: 'MusicalInstruments', keywords: ['guitar', 'digital piano', 'microphone', 'studio headphones'] },
  { category: 'Arts, Crafts & Sewing', searchIndex: 'ArtsAndCrafts', keywords: ['sewing machine', 'acrylic paint set', 'cricut'] },
  { category: 'Grocery & Gourmet Food', searchIndex: 'GroceryAndGourmetFood', keywords: ['coffee beans', 'snacks', 'olive oil'] },
  { category: 'Books', searchIndex: 'Books', keywords: ['bestseller', 'cookbook', 'childrens books'] },
];

/**
 * The cron run has a time budget, so start from a different category each day;
 * otherwise categories at the end of the list would never be searched on a timeout.
 */
export function rotatedTargets(targets = DEAL_TARGETS, date = new Date()): DealTarget[] {
  const offset = Math.floor(date.getTime() / 86_400_000) % targets.length;
  return [...targets.slice(offset), ...targets.slice(0, offset)];
}

/** Defaults for a sync run; all overridable from the CLI or env. */
export const SYNC_DEFAULTS = {
  /** Only import items at least this much off the list price. */
  minDiscount: Number(process.env.DEALS_MIN_DISCOUNT) || 20,
  /** Result pages to read per keyword (10 items each, Amazon caps at 10). */
  pagesPerKeyword: Number(process.env.DEALS_PAGES_PER_KEYWORD) || 1,
  /** Auto-imported products not seen in a search or refresh for this long are hidden. */
  staleAfterHours: 24,
};
