'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import clsx from 'clsx';

interface ClientFiltersProps {
  category?: string;
  minDiscount?: string;
  search?: string;
  sortBy?: string;
  categories: string[];
}

export function ClientFilters({ 
  category: initialCategory, 
  minDiscount: initialDiscount, 
  search, 
  sortBy: initialSortBy,
  categories 
}: ClientFiltersProps) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) {
    return <div className="w-64 border-r border-gray-200 dark:border-gray-800 pr-6 shrink-0"></div>;
  }
  
  return (
    <div className="w-64 border-r border-gray-200 dark:border-gray-800 pr-6 shrink-0">
      {/* Categories filter */}
      <div className="mb-8">
        <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-white">{t('common.categories')}</h3>
        <ul className="space-y-2">
          <li>
            <Link 
              href="/products" 
              className={clsx(
                'block text-sm',
                !initialCategory 
                ? 'text-primary dark:text-primary font-medium' 
                : 'text-gray-600 dark:text-white hover:text-primary dark:hover:text-primary'
              )}
            >
              {t('common.allCategories')}
            </Link>
          </li>
          {categories.map((cat) => (
            <li key={cat}>
              <Link 
                href={`/products?category=${encodeURIComponent(cat)}`}
                className={clsx(
                  'block text-sm',
                  initialCategory === cat 
                  ? 'text-primary dark:text-primary font-medium' 
                  : 'text-gray-600 dark:text-white hover:text-primary dark:hover:text-primary'
                )}
              >
                {cat}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      
      {/* Discount filter */}
      <div className="mb-8">
        <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-white">{t('common.minDiscount')}</h3>
        <ul className="space-y-2">
          {[0, 10, 20, 30, 50].map((discount) => (
            <li key={discount}>
              <Link 
                href={`/products?${getDiscountQueryString(discount, initialCategory, initialSortBy)}`}
                className={clsx(
                  'block text-sm',
                  initialDiscount === discount.toString() 
                  ? 'text-primary dark:text-primary font-medium' 
                  : 'text-gray-600 dark:text-white hover:text-primary dark:hover:text-primary'
                )}
              >
                {discount > 0 ? `${discount}%+` : t('common.any')}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      
      {/* Sort options */}
      <div className="mb-8">
        <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-white">{t('common.sort')}</h3>
        <ul className="space-y-2">
          {[
            { value: 'newest', label: t('common.newest') },
            { value: 'price-asc', label: t('common.priceLowToHigh') },
            { value: 'price-desc', label: t('common.priceHighToLow') },
            { value: 'discount-desc', label: t('common.biggestDiscount') }
          ].map((sort) => (
            <li key={sort.value}>
              <Link 
                href={`/products?${getSortQueryString(sort.value, initialCategory, initialDiscount)}`}
                className={clsx(
                  'block text-sm',
                  initialSortBy === sort.value 
                  ? 'text-primary dark:text-primary font-medium' 
                  : 'text-gray-600 dark:text-white hover:text-primary dark:hover:text-primary'
                )}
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