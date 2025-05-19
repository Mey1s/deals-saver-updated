// Define product categories with their icon names
// These icons should be used with an icon library like react-icons, heroicons, etc.

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export const CATEGORIES: Category[] = [
  { id: 'appliances', name: 'Appliances', icon: 'BeakerIcon' },
  { id: 'apps_games', name: 'Apps & Games', icon: 'CommandLineIcon' },
  { id: 'arts_crafts_sewing', name: 'Arts, Crafts & Sewing', icon: 'PaintBrushIcon' },
  { id: 'automotive_parts_accessories', name: 'Automotive Parts & Accessories', icon: 'TruckIcon' },
  { id: 'baby', name: 'Baby', icon: 'FaceSmileIcon' },
  { id: 'beauty_personal_care', name: 'Beauty & Personal Care', icon: 'SparklesIcon' },
  { id: 'books', name: 'Books', icon: 'BookOpenIcon' },
  { id: 'cds_vinyl', name: 'CDs & Vinyl', icon: 'MusicalNoteIcon' },
  { id: 'cell_phones_accessories', name: 'Cell Phones & Accessories', icon: 'DevicePhoneMobileIcon' },
  { id: 'clothing_shoes_jewelry', name: 'Clothing, Shoes & Jewelry', icon: 'TShirtIcon' },
  { id: 'collectibles_fine_art', name: 'Collectibles & Fine Art', icon: 'StarIcon' },
  { id: 'computers', name: 'Computers', icon: 'ComputerDesktopIcon' },
  { id: 'digital_music', name: 'Digital Music', icon: 'MusicalNoteIcon' },
  { id: 'electronics', name: 'Electronics', icon: 'DevicePhoneMobileIcon' },
  { id: 'entertainment_collectibles', name: 'Entertainment Collectibles', icon: 'FilmIcon' },
  { id: 'gift_cards', name: 'Gift Cards', icon: 'GiftIcon' },
  { id: 'grocery_gourmet_food', name: 'Grocery & Gourmet Food', icon: 'CakeIcon' },
  { id: 'handmade', name: 'Handmade', icon: 'HandRaisedIcon' },
  { id: 'health_household', name: 'Health & Household', icon: 'HeartIcon' },
  { id: 'home_kitchen', name: 'Home & Kitchen', icon: 'HomeIcon' },
  { id: 'industrial_scientific', name: 'Industrial & Scientific', icon: 'BeakerIcon' },
  { id: 'kindle_store', name: 'Kindle Store', icon: 'BookOpenIcon' },
  { id: 'luggage_travel_gear', name: 'Luggage & Travel Gear', icon: 'PaperAirplaneIcon' },
  { id: 'luxury_stores', name: 'Luxury Stores', icon: 'SparklesIcon' },
  { id: 'movies_tv', name: 'Movies & TV', icon: 'FilmIcon' },
  { id: 'musical_instruments', name: 'Musical Instruments', icon: 'MusicalNoteIcon' },
  { id: 'office_products', name: 'Office Products', icon: 'BriefcaseIcon' },
  { id: 'patio_lawn_garden', name: 'Patio, Lawn & Garden', icon: 'TreeIcon' },
  { id: 'pet_supplies', name: 'Pet Supplies', icon: 'ArchiveBoxIcon' },
  { id: 'smart_home', name: 'Smart Home', icon: 'HomeModernIcon' },
  { id: 'software', name: 'Software', icon: 'CodeBracketIcon' },
  { id: 'sports_outdoors', name: 'Sports & Outdoors', icon: 'GlobeAmericasIcon' },
  { id: 'subscription_boxes', name: 'Subscription Boxes', icon: 'InboxIcon' },
  { id: 'tools_home_improvement', name: 'Tools & Home Improvement', icon: 'WrenchIcon' },
  { id: 'toys_games', name: 'Toys & Games', icon: 'PuzzlePieceIcon' },
  { id: 'video_games', name: 'Video Games', icon: 'CommandLineIcon' },
  { id: 'other', name: 'Other', icon: 'TagIcon' }
];

// Helper function to get a category by ID
export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find(category => category.id.toLowerCase() === id.toLowerCase());
}

// Helper function to get a category by name
export function getCategoryByName(name: string): Category | undefined {
  return CATEGORIES.find(category => category.name.toLowerCase() === name.toLowerCase());
}

// Get array of category names only
export const CATEGORY_NAMES = CATEGORIES.map(category => category.name); 