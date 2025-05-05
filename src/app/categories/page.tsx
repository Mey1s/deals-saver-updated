import { Metadata } from 'next';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import CategoryDisplay from './CategoryDisplay';
import { CATEGORIES } from '@/constants/categories';

export const metadata: Metadata = {
  title: 'Deal Whisperer - Categories',
  description: 'Browse product categories and find the best deals on our platform',
  keywords: 'product categories, deals, discounts, shopping categories',
};

// Type definition for category data
type CategoryData = {
  name: string;
  count: number;
  icon: string;
};

// Server component to fetch category data with error handling
async function getCategories(): Promise<CategoryData[]> {
  try {
    await connectDB();
    
    // Get all unique categories with their product counts
    const categoryStats = await ProductModel.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } } // Sort by popularity (count)
    ]);
    
    // Transform MongoDB documents to plain objects with proper structure
    return categoryStats.map((item: any) => {
      const plainItem = JSON.parse(JSON.stringify(item));
      const categoryName = plainItem._id || 'Other';
      
      // Find the matching category from our constants
      const categoryMatch = CATEGORIES.find(cat => 
        cat.name.toLowerCase() === categoryName.toLowerCase()
      ) || CATEGORIES[CATEGORIES.length - 1]; // Default to 'Other' category
      
      return {
        name: categoryName,
        count: plainItem.count,
        icon: categoryMatch.icon
      };
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export default async function CategoriesPage() {
  // Fetch categories data
  const categories = await getCategories();
  
  return <CategoryDisplay categories={categories} />;
} 