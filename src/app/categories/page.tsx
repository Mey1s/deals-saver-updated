import { Metadata } from 'next';
import Link from 'next/link';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { Sparkles } from 'lucide-react';
import styles from './styles.module.css';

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
    <div className={styles.container}>
      <div className={styles.header}>
        <Sparkles className={styles.headerIcon} />
        <h1 className={styles.title}>
          Discover Categories
        </h1>
      </div>
      
      <p className={styles.description}>
        Explore our curated selection of deals across various categories and find exactly what you're looking for.
      </p>
      
      <div className={styles.grid}>
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/products?category=${encodeURIComponent(category.name)}`}
            className={styles.card}
          >
            <div className={styles.cardOverlay}></div>
            
            <div className={styles.cardBackground}>
              {/* Background pattern */}
              <div className={styles.cardPattern}></div>
            </div>
            
            <div className={styles.cardContent}>
              <div className={styles.cardIcon}>
                {categoryIcons[category.name] || defaultIcon}
              </div>
              
              <h2 className={styles.cardTitle}>
                {category.name}
              </h2>
              
              <div className={styles.cardBadge}>
                {category.count} {category.count === 1 ? 'product' : 'products'}
              </div>
            </div>
          </Link>
        ))}
      </div>
      
      {categories.length === 0 && (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🔍</div>
          <p className={styles.emptyTitle}>
            No categories found at the moment.
          </p>
          <p className={styles.emptyDescription}>
            Our team is working on adding exciting new deals. Check back soon!
          </p>
        </div>
      )}
    </div>
  );
} 