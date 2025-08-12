import { CATEGORIES } from '@/constants/categories';

// Keywords mapping for category detection with improved specificity
const CATEGORY_KEYWORDS: { [key: string]: string[] } = {
  'Appliances': ['refrigerator', 'washer', 'dryer', 'dishwasher', 'microwave', 'oven', 'stove', 'blender', 'mixer', 'toaster', 'coffee maker', 'juicer', 'air fryer', 'slow cooker', 'rice cooker', 'food processor'],
  'Apps & Games': ['mobile app', 'android app', 'ios app', 'video game', 'console', 'controller', 'gaming app', 'software application'],
  'Arts, Crafts & Sewing': ['paint brush', 'canvas', 'yarn', 'fabric', 'needle', 'thread', 'scissors', 'glue', 'cardstock', 'knitting', 'crochet', 'embroidery', 'sewing machine', 'art supplies', 'craft kit'],
  'Automotive Parts & Accessories': ['car tire', 'car battery', 'motor oil', 'oil filter', 'brake pad', 'headlight', 'taillight', 'car mirror', 'seat cover', 'floor mat', 'car seat', 'automotive', 'vehicle'],
  'Baby': ['baby diaper', 'baby formula', 'baby bottle', 'pacifier', 'crib', 'stroller', 'baby car seat', 'high chair', 'baby food', 'onesie', 'baby rattle', 'baby toy', 'baby clothes', 'infant', 'toddler'],
  'Beauty & Personal Care': ['makeup', 'cosmetic', 'skincare', 'shampoo', 'conditioner', 'lotion', 'perfume', 'cologne', 'razor', 'nail polish', 'hair dryer', 'curling iron', 'beauty', 'personal care'],
  'Books': ['book', 'novel', 'textbook', 'magazine', 'journal', 'notebook', 'diary', 'calendar', 'planner', 'ebook', 'kindle', 'romance', 'fiction', 'nonfiction', 'author', 'publisher'],
  'CDs & Vinyl': ['cd', 'vinyl', 'record', 'album', 'music', 'audio', 'compact disc', 'lp record', 'music cd'],
  'Cell Phones & Accessories': ['smartphone', 'iphone', 'android', 'phone case', 'phone charger', 'phone cable', 'headphone', 'earbud', 'screen protector', 'power bank', 'phone holder', 'mobile phone'],
  'Clothing, Shoes & Jewelry': ['shirt', 'pants', 'dress', 'shoes', 'jewelry', 'necklace', 'ring', 'earring', 'bracelet', 'watch', 'handbag', 'purse', 'wallet', 'belt', 'hat', 'scarf', 'jacket', 'sweater', 'clothing', 'apparel'],
  'Collectibles & Fine Art': ['collectible', 'painting', 'sculpture', 'figurine', 'trading card', 'coin', 'stamp', 'antique', 'fine art', 'collector'],
  'Computers': ['laptop', 'desktop', 'pc', 'mac', 'keyboard', 'mouse', 'monitor', 'printer', 'scanner', 'webcam', 'hard drive', 'ssd', 'computer', 'notebook'],
  'Digital Music': ['digital music', 'mp3', 'streaming', 'download', 'music file', 'spotify', 'apple music', 'digital download'],
  'Electronics': ['electronic', 'gadget', 'device', 'tech', 'technology', 'smart', 'wireless', 'bluetooth', 'usb', 'hdmi', 'cable', 'speaker', 'camera', 'electronics'],
  'Entertainment Collectibles': ['action figure', 'model', 'statue', 'pop vinyl', 'collectible figure', 'entertainment'],
  'Gift Cards': ['gift card', 'voucher', 'prepaid card', 'amazon gift card', 'egift'],
  'Grocery & Gourmet Food': ['food', 'grocery', 'snack', 'beverage', 'drink', 'candy', 'chocolate', 'coffee', 'tea', 'spice', 'sauce', 'condiment', 'fruit', 'vegetable', 'organic', 'gourmet'],
  'Handmade': ['handmade', 'artisan', 'crafted', 'custom', 'personalized', 'handcrafted', 'hand made'],
  'Health & Household': ['vitamin', 'supplement', 'medicine', 'bandage', 'first aid', 'cleaning', 'detergent', 'soap', 'toilet paper', 'paper towel', 'napkin', 'health', 'household', 'medical'],
  'Home & Kitchen': ['kitchen', 'cookware', 'utensil', 'furniture', 'decor', 'pillow', 'blanket', 'towel', 'curtain', 'rug', 'lamp', 'pot', 'pressure cooker', 'instant pot', 'kitchen tool', 'home', 'kitchenware'],
  'Industrial & Scientific': ['industrial', 'scientific', 'laboratory', 'equipment', 'tool', 'machine', 'sensor', 'instrument', 'microscope', 'lab'],
  'Kindle Store': ['kindle', 'ebook', 'digital book', 'e-reader', 'kindle paperwhite', 'kindle store'],
  'Luggage & Travel Gear': ['luggage', 'suitcase', 'backpack', 'travel', 'passport', 'wallet', 'bag', 'duffel', 'travel pillow', 'travel gear'],
  'Luxury Stores': ['luxury', 'premium', 'designer', 'exclusive', 'high-end', 'gucci', 'louis vuitton', 'luxury brand'],
  'Movies & TV': ['movie', 'dvd', 'blu-ray', 'streaming', 'television', 'tv show', 'film', 'netflix', 'movie dvd'],
  'Musical Instruments': ['guitar', 'piano', 'drum', 'violin', 'flute', 'saxophone', 'microphone', 'amplifier', 'keyboard', 'musical instrument'],
  'Office Products': ['office', 'desk', 'chair', 'paper', 'pen', 'pencil', 'stapler', 'folder', 'binder', 'calendar', 'whiteboard', 'printer', 'office product'],
  'Patio, Lawn & Garden': ['patio', 'lawn', 'garden', 'plant', 'flower', 'seed', 'fertilizer', 'tool', 'mower', 'sprinkler', 'furniture', 'grill', 'garden tool'],
  'Pet Supplies': ['pet', 'dog', 'cat', 'pet food', 'pet toy', 'pet bed', 'collar', 'leash', 'litter', 'treat', 'pet supply'],
  'Smart Home': ['smart home', 'smart device', 'automation', 'hub', 'sensor', 'thermostat', 'light bulb', 'security camera', 'alexa', 'google home', 'smart'],
  'Software': ['software', 'program', 'application', 'suite', 'license', 'download', 'microsoft office', 'software program'],
  'Sports & Outdoors': ['sport', 'outdoor', 'fitness', 'exercise', 'gym', 'bike', 'bicycle', 'tent', 'camping', 'hiking', 'fishing', 'golf', 'protein shaker', 'protein bottle', 'fitness equipment', 'workout', 'training', 'athletic', 'shaker bottle', 'protein mix', 'protein shake', 'sports'],
  'Subscription Boxes': ['subscription', 'box', 'monthly', 'delivery', 'service', 'subscription box'],
  'Tools & Home Improvement': ['drill', 'hammer', 'screwdriver', 'wrench', 'saw', 'ladder', 'paint', 'brush', 'hardware', 'power tool', 'tool', 'home improvement'],
  'Toys & Games': ['toy', 'game', 'puzzle', 'board game', 'doll', 'action figure', 'building block', 'educational', 'lego', 'building set', 'kids toy', 'children toy'],
  'Video Games': ['video game', 'console', 'controller', 'gaming', 'playstation', 'xbox', 'nintendo', 'game cartridge', 'gaming headset', 'video gaming']
};

// Negative keywords to avoid false positives
const NEGATIVE_KEYWORDS: { [key: string]: string[] } = {
  'Baby': ['protein', 'fitness', 'workout', 'gym', 'sport', 'athletic', 'training', 'supplement', 'shake', 'shaker', 'adult', 'men', 'women', 'teen'],
  'Sports & Outdoors': ['baby', 'infant', 'toddler', 'diaper', 'formula', 'pacifier', 'crib', 'stroller', 'baby food', 'baby bottle'],
  'Health & Household': ['baby', 'infant', 'toddler', 'diaper', 'formula', 'pacifier', 'crib', 'stroller', 'baby food'],
  'Books': ['notebook', 'journal', 'diary', 'planner', 'calendar', 'paper', 'pen', 'pencil', 'office'],
  'Office Products': ['book', 'novel', 'fiction', 'romance', 'author', 'publisher', 'kindle', 'ebook'],
  'Home & Kitchen': ['car', 'automotive', 'vehicle', 'tire', 'battery', 'automotive'],
  'Automotive Parts & Accessories': ['kitchen', 'cookware', 'utensil', 'furniture', 'decor', 'home'],
  'Electronics': ['book', 'novel', 'fiction', 'romance', 'author', 'publisher', 'notebook', 'journal'],
  'Computers': ['phone', 'smartphone', 'mobile', 'cell', 'iphone', 'android'],
  'Cell Phones & Accessories': ['laptop', 'desktop', 'computer', 'pc', 'mac', 'notebook'],
  'Toys & Games': ['adult', 'men', 'women', 'teen', 'professional', 'industrial'],
  'Tools & Home Improvement': ['toy', 'game', 'puzzle', 'doll', 'children', 'kids', 'educational'],
  'Pet Supplies': ['human', 'people', 'person', 'adult', 'men', 'women'],
  'Beauty & Personal Care': ['pet', 'dog', 'cat', 'animal', 'veterinary'],
  'Grocery & Gourmet Food': ['toy', 'game', 'electronic', 'device', 'tech', 'gadget'],
  'Clothing, Shoes & Jewelry': ['food', 'grocery', 'snack', 'beverage', 'drink', 'candy', 'chocolate'],
  'Appliances': ['toy', 'game', 'electronic', 'gadget', 'small device'],
  'Arts, Crafts & Sewing': ['food', 'grocery', 'snack', 'beverage', 'drink', 'electronic', 'device']
};

/**
 * Detect category from product title and description with improved accuracy
 * @param title - Product title
 * @param description - Product description (optional)
 * @returns Category name or 'Other' if no match found
 */
export function detectCategory(title: string, description?: string): string {
  const text = `${title} ${description || ''}`.toLowerCase();
  
  // Count keyword matches for each category with weighted scoring
  const categoryScores: { [key: string]: number } = {};
  
  for (const [categoryName, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    let negativeScore = 0;
    
    // Check positive keywords with weighted scoring
    for (const keyword of keywords) {
      const keywordLower = keyword.toLowerCase();
      if (text.includes(keywordLower)) {
        // Give higher weight to longer, more specific keywords
        const weight = keywordLower.split(' ').length; // Multi-word keywords get higher weight
        score += weight;
        
        // Bonus for exact matches in title
        if (title.toLowerCase().includes(keywordLower)) {
          score += 2; // Title matches are more important
        }
      }
    }
    
    // Check negative keywords (reduce score if found)
    const negativeKeywords = NEGATIVE_KEYWORDS[categoryName] || [];
    for (const keyword of negativeKeywords) {
      if (text.includes(keyword.toLowerCase())) {
        negativeScore += 3; // Negative keywords have higher weight to prevent false positives
      }
    }
    
    // Apply negative score
    score = Math.max(0, score - negativeScore);
    
    if (score > 0) {
      categoryScores[categoryName] = score;
    }
  }
  
  // Find the category with the highest score
  if (Object.keys(categoryScores).length > 0) {
    const bestMatch = Object.entries(categoryScores).reduce((a, b) => 
      categoryScores[a[0]] > categoryScores[b[0]] ? a : b
    );
    
    // Only return the match if it has a reasonable score (at least 2 points for better accuracy)
    if (bestMatch[1] >= 2) {
      return bestMatch[0];
    }
  }
  
  // Fallback to 'Other' if no good match found
  return 'Other';
}

/**
 * Get category by name with fallback to 'Other'
 * @param categoryName - Category name to look up
 * @returns Category object or 'Other' category
 */
export function getCategoryByName(categoryName: string): typeof CATEGORIES[0] {
  const category = CATEGORIES.find(cat => cat.name.toLowerCase() === categoryName.toLowerCase());
  return category || CATEGORIES.find(cat => cat.name === 'Other')!;
} 