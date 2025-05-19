'use client';

import Link from 'next/link';
import { useState } from 'react';
import styles from '@/app/categories/categories.module.css';
import { useTheme } from '@/components/ThemeProvider';

type Category = {
  name: string;
  count: number;
  icon: string;
};

type CategoryDisplayProps = {
  categories: Category[];
};

export default function CategoryDisplay({ categories }: CategoryDisplayProps) {
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filter categories based on search term
  const filteredCategories = categories.filter(category => 
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.cardIcon}>🏷️</span>
        <h1 className={styles.title}>Browse Categories</h1>
      </div>
      <p className={styles.description}>
        Find the best deals by category. Click on a category to see all related products.
      </p>
      
      <div className="mb-6">
        <label htmlFor="category-search-component" className="sr-only">Search categories</label>
        <input
          type="text"
          id="category-search-component"
          placeholder="Search categories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary"
          aria-label="Search categories"
        />
      </div>
      
      {filteredCategories.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🔍</div>
          <h3 className={styles.emptyTitle}>No categories found</h3>
          <p className={styles.emptyDescription}>
            No categories matching "{searchTerm}" were found. Try a different search term.
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredCategories.map((category) => (
            <Link 
              href={`/products?category=${encodeURIComponent(category.name)}`}
              key={category.name}
              className={styles.card}
            >
              <div className={styles.cardContent}>
                <div className={styles.cardIconWrapper}>
                  <span className={styles.cardIcon}>{category.icon}</span>
                </div>
                <h2 className={styles.cardTitle}>{category.name}</h2>
                <p className={styles.cardCount}>
                  {category.count} {category.count === 1 ? 'product' : 'products'}
                </p>
                <span className={styles.cardBadge}>View deals</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
} 