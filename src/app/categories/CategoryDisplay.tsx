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
  }, []);
  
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
    <div className={`${styles.container} ${theme === 'dark' ? styles.darkContainer : ''}`}>
      <div className={styles.headerSection}>
        <div className={styles.headerContent}>
          <div className={styles.headerIcon}>
            <CategoryIcon iconName="TagIcon" className={styles.headerIconSvg} />
          </div>
          <div>
            <h1 className={`${styles.title} ${theme === 'dark' ? styles.darkText : ''}`}>
              Browse Categories
            </h1>
            <p className={`${styles.subtitle} ${theme === 'dark' ? styles.darkSubtitle : ''}`}>
              Find the best deals by category. We've curated the top deals for you.
            </p>
          </div>
        </div>
      </div>

      <div className={styles.searchWrapper}>
        <div className={`${styles.searchContainer} ${theme === 'dark' ? styles.darkSearchContainer : ''}`}>
          <svg 
            className={`${styles.searchIcon} ${theme === 'dark' ? styles.darkIcon : ''}`} 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={handleSearchChange}
            className={`${styles.searchInput} ${theme === 'dark' ? styles.darkInput : ''}`}
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className={`${styles.clearButton} ${theme === 'dark' ? styles.darkClearButton : ''}`}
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
        <div className={`${styles.emptyState} ${theme === 'dark' ? styles.darkEmptyState : ''}`}>
          <div className={styles.emptyStateIcon}>
            <CategoryIcon iconName="TagIcon" className={styles.emptyStateIconSvg} />
          </div>
          <h2 className={`${styles.emptyStateTitle} ${theme === 'dark' ? styles.darkText : ''}`}>
            No categories found
          </h2>
          <p className={`${styles.emptyStateDescription} ${theme === 'dark' ? styles.darkDescription : ''}`}>
            No categories matching "{searchTerm}" were found. Try a different search term.
          </p>
        </div>
      ) : (
        <div className={styles.categoryGrid}>
          {filteredCategories.map((category) => (
            <Link 
              href={`/products?category=${encodeURIComponent(category.name)}`}
              key={category.name}
              className={`${styles.categoryCard} ${theme === 'dark' ? styles.darkCategoryCard : ''}`}
            >
              <div className={`${styles.categoryIconWrapper} ${theme === 'dark' ? styles.darkIconWrapper : ''}`}>
                <CategoryIcon iconName={category.icon} className={styles.categoryIconSvg} />
              </div>
              <h2 className={`${styles.categoryName} ${theme === 'dark' ? styles.darkText : ''}`}>
                {category.name}
              </h2>
              <div className={`${styles.categoryMeta} ${theme === 'dark' ? styles.darkMeta : ''}`}>
                <span className={styles.categoryCount}>
                  {category.count} {category.count === 1 ? 'product' : 'products'}
                </span>
              </div>
              <div className={`${styles.viewDealsButton} ${theme === 'dark' ? styles.darkViewDealsButton : ''}`}>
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