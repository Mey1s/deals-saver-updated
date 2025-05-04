'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useTheme } from '../ThemeProvider';
import { CATEGORY_NAMES } from '@/constants/categories';
import styles from './ClientFilters.module.css';

interface ClientFiltersProps {
  category?: string;
  minDiscount?: string;
  search?: string;
  sortBy?: string;
  categories?: string[]; // Made optional since we'll use CATEGORY_NAMES as default
}

export function ClientFilters({ 
  category: initialCategory, 
  minDiscount: initialDiscount, 
  search, 
  sortBy: initialSortBy,
  categories = CATEGORY_NAMES // Default to our constant if not provided
}: ClientFiltersProps) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) {
    return <div className={styles.sidebar}></div>;
  }
  
  // Apply theme classes to elements
  const filterContainerClass = `${styles.filterContainer} ${theme === 'dark' ? styles.dark : ''}`;
  const filterHeadingClass = `${styles.filterHeading} ${theme === 'dark' ? styles.dark : ''}`;
  const filterLabelClass = `${styles.filterLabel} ${theme === 'dark' ? styles.dark : ''}`;
  
  return (
    <div className={styles.sidebar}>
      {/* Categories filter */}
      <div className={filterContainerClass}>
        <h3 className={filterHeadingClass}>{t('common.categories')}</h3>
        <ul className={styles.filterList}>
          <li>
            <Link 
              href="/products" 
              className={filterLabelClass}
              style={{ 
                fontWeight: !initialCategory ? '600' : 'normal',
                color: !initialCategory ? (theme === 'dark' ? '#60a5fa' : '#3b82f6') : ''
              }}
            >
              {t('common.allCategories')}
            </Link>
          </li>
          {categories.map((cat) => (
            <li key={cat}>
              <Link 
                href={`/products?category=${encodeURIComponent(cat)}`}
                className={filterLabelClass}
                style={{ 
                  fontWeight: initialCategory === cat ? '600' : 'normal',
                  color: initialCategory === cat ? (theme === 'dark' ? '#60a5fa' : '#3b82f6') : ''
                }}
              >
                {t(`common.${cat.toLowerCase()}`, cat)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      
      {/* Discount filter */}
      <div className={filterContainerClass}>
        <h3 className={filterHeadingClass}>{t('common.minDiscount')}</h3>
        <ul className={styles.filterList}>
          {[0, 10, 20, 30, 50].map((discount) => (
            <li key={discount} className={styles.filterItem}>
              <Link 
                href={`/products?${getDiscountQueryString(discount, initialCategory, initialSortBy)}`}
                className={filterLabelClass}
                style={{ 
                  fontWeight: initialDiscount === discount.toString() ? '600' : 'normal',
                  color: initialDiscount === discount.toString() ? (theme === 'dark' ? '#60a5fa' : '#3b82f6') : ''
                }}
              >
                {discount > 0 ? `${discount}%+` : t('common.any')}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      
      {/* Sort options */}
      <div className={filterContainerClass}>
        <h3 className={filterHeadingClass}>{t('common.sort')}</h3>
        <ul className={styles.filterList}>
          {[
            { value: 'newest', label: t('common.newest') },
            { value: 'price-asc', label: t('common.priceLowToHigh') },
            { value: 'price-desc', label: t('common.priceHighToLow') },
            { value: 'discount-desc', label: t('common.biggestDiscount') }
          ].map((sort) => (
            <li key={sort.value} className={styles.filterItem}>
              <Link 
                href={`/products?${getSortQueryString(sort.value, initialCategory, initialDiscount)}`}
                className={filterLabelClass}
                style={{ 
                  fontWeight: initialSortBy === sort.value ? '600' : 'normal',
                  color: initialSortBy === sort.value ? (theme === 'dark' ? '#60a5fa' : '#3b82f6') : ''
                }}
              >
                {sort.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Helper function to build query string for discount filters
function getDiscountQueryString(discount: number, category?: string, sortBy?: string): string {
  const params = new URLSearchParams();
  
  if (discount > 0) {
    params.set('minDiscount', discount.toString());
  }
  
  if (category) {
    params.set('category', category);
  }
  
  if (sortBy) {
    params.set('sortBy', sortBy);
  }
  
  return params.toString();
}

// Helper function to build query string for sort options
function getSortQueryString(sortValue: string, category?: string, minDiscount?: string): string {
  const params = new URLSearchParams();
  
  params.set('sortBy', sortValue);
  
  if (category) {
    params.set('category', category);
  }
  
  if (minDiscount) {
    params.set('minDiscount', minDiscount);
  }
  
  return params.toString();
} 