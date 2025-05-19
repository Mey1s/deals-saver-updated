'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import CategoryIcon from '@/components/icons/CategoryIcon';
import styles from './categories.module.css';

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
  const [mounted, setMounted] = useState(false);
  
  // Set mounted state after component mounts to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
    
    // Set theme attribute on document
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  
  // Filter categories based on search term
  const filteredCategories = categories.filter(category => 
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  return (
    <div className={styles.container} data-theme={theme}>
      <div className={styles.headerSection}>
        <div className={styles.headerContent}>
          <div className={styles.headerIcon}>
            <CategoryIcon iconName="TagIcon" className={styles.headerIconSvg} />
          </div>
          <div>
            <h1 className={styles.title}>
              Browse Categories
            </h1>
            <p className={styles.subtitle}>
              Find the best deals by category. We've curated the top deals for you.
            </p>
          </div>
        </div>
      </div>

      <div className={styles.searchWrapper}>
        <div className={styles.searchContainer}>
          <label htmlFor="category-search" className="sr-only">Search categories</label>
          <svg 
            className={styles.searchIcon} 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            id="category-search"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={handleSearchChange}
            className={styles.searchInput}
            aria-label="Search categories"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className={styles.clearButton}
              aria-label="Clear search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>
      </div>
      
      {filteredCategories.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyStateIcon}>
            <CategoryIcon iconName="TagIcon" className={styles.emptyStateIconSvg} />
          </div>
          <h2 className={styles.emptyStateTitle}>
            No categories found
          </h2>
          <p className={styles.emptyStateDescription}>
            No categories matching "{searchTerm}" were found. Try a different search term.
          </p>
        </div>
      ) : (
        <div className={styles.categoryGrid}>
          {filteredCategories.map((category) => (
            <Link 
              href={`/products?category=${encodeURIComponent(category.name)}`}
              key={category.name}
              className={styles.categoryCard}
            >
              <div className={styles.categoryIconWrapper}>
                <CategoryIcon iconName={category.icon} className={styles.categoryIconSvg} />
              </div>
              <h2 className={styles.categoryName}>
                {category.name}
              </h2>
              <div className={styles.categoryMeta}>
                <span className={styles.categoryCount}>
                  {category.count} {category.count === 1 ? 'product' : 'products'}
                </span>
              </div>
              <div className={styles.viewDealsButton}>
                <span>View Deals</span>
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  className={styles.arrowIcon}
                >
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
} 