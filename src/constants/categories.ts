// Define product categories with their icon names
// These icons should be used with an icon library like react-icons, heroicons, etc.

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export const CATEGORIES: Category[] = [
  { id: 'electronics', name: 'Electronics', icon: 'DevicePhoneMobileIcon' },
  { id: 'clothing', name: 'Clothing', icon: 'ShirtIcon' },
  { id: 'home', name: 'Home', icon: 'HomeIcon' },
  { id: 'beauty', name: 'Beauty', icon: 'SparklesIcon' },
  { id: 'books', name: 'Books', icon: 'BookOpenIcon' },
  { id: 'sports', name: 'Sports', icon: 'GlobeAmericasIcon' },
  { id: 'toys', name: 'Toys', icon: 'PuzzlePieceIcon' },
  { id: 'automotive', name: 'Automotive', icon: 'TruckIcon' },
  { id: 'garden', name: 'Garden', icon: 'TreeIcon' },
  { id: 'furniture', name: 'Furniture', icon: 'SquareIcon' },
  { id: 'jewelry', name: 'Jewelry', icon: 'StarIcon' },
  { id: 'food', name: 'Food', icon: 'CakeIcon' },
  { id: 'health', name: 'Health', icon: 'HeartIcon' },
  { id: 'kitchen', name: 'Kitchen', icon: 'FireIcon' },
  { id: 'outdoor', name: 'Outdoor', icon: 'MountainIcon' },
  { id: 'pets', name: 'Pets', icon: 'PawPrintIcon' },
  { id: 'baby', name: 'Baby', icon: 'FaceSmileIcon' },
  { id: 'tools', name: 'Tools', icon: 'WrenchIcon' },
  { id: 'travel', name: 'Travel', icon: 'PaperAirplaneIcon' },
  { id: 'office', name: 'Office', icon: 'BriefcaseIcon' },
  { id: 'gaming', name: 'Gaming', icon: 'CommandLineIcon' },
  { id: 'art', name: 'Art', icon: 'PaintBrushIcon' },
  { id: 'music', name: 'Music', icon: 'MusicalNoteIcon' },
  { id: 'fitness', name: 'Fitness', icon: 'BoltIcon' },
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