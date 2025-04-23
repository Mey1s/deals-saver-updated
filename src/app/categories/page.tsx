import { Metadata } from 'next';
import Link from 'next/link';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Deal Whisperer - Categories',
  description: 'Browse product categories',
};

async function getCategories() {
  await connectDB();
  
  // Get all unique categories with their product counts
  const categoryStats = await ProductModel.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  
  // Properly serialize MongoDB documents to plain objects
  return categoryStats.map((item: any) => {
    // Use JSON.stringify/parse to convert MongoDB objects to plain objects
    const plainItem = JSON.parse(JSON.stringify(item));
    return {
      name: plainItem._id,
      count: plainItem.count
    };
  });
}

export default async function CategoriesPage() {
  const categories = await getCategories();
  
  // Define category icons or emojis (can be replaced with proper icons in a production app)
  const categoryIcons: Record<string, string> = {
    'Electronics': '📱',
    'Clothing': '👕',
    'Home': '🏠',
    'Beauty': '💄',
    'Books': '📚',
    'Sports': '🏈',
    'Toys': '🧸',
    'Automotive': '🚗',
    'Garden': '🌱',
    'Furniture': '🪑',
    'Jewelry': '💍',
    'Food': '🍕',
    'Health': '💊',
  };
  
  // Default emoji for categories without a specific icon
  const defaultIcon = '🏷️';
  
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
      <div className="flex items-center gap-3 mb-2">
        <Sparkles className="h-6 w-6 text-amber-500" />
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-500 text-transparent bg-clip-text">
          Discover Categories
        </h1>
      </div>
      
      <p className="text-gray-600 dark:text-gray-400 mb-10 max-w-2xl">
        Explore our curated selection of deals across various categories and find exactly what you're looking for.
      </p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/products?category=${encodeURIComponent(category.name)}`}
            className="group relative overflow-hidden rounded-xl transition-all duration-300 hover:scale-105"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/80 to-blue-500/80 opacity-90 group-hover:opacity-100 transition-opacity z-10"></div>
            
            <div className="absolute inset-0 bg-white dark:bg-gray-800 shadow-lg z-0">
              {/* Background pattern */}
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#444_1px,transparent_1px)] dark:bg-[radial-gradient(#ccc_1px,transparent_1px)] [background-size:20px_20px]"></div>
            </div>
            
            <div className="relative p-8 flex flex-col h-full z-20 text-white">
              <div className="text-4xl mb-3">
                {categoryIcons[category.name] || defaultIcon}
              </div>
              
              <h2 className="text-2xl font-bold mb-2 group-hover:underline decoration-2 underline-offset-4">
                {category.name}
              </h2>
              
              <div className="mt-auto">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm">
                  {category.count} {category.count === 1 ? 'product' : 'products'}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      
      {categories.length === 0 && (
        <div className="text-center py-16 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">
            No categories found at the moment.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Our team is working on adding exciting new deals. Check back soon!
          </p>
        </div>
      )}
    </div>
  );
} 