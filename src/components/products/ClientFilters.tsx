'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface ClientFiltersProps {
  category?: string;
  minDiscount?: string;
  search?: string;
  sortBy?: string;
  categories: string[];
}

export function ClientFilters({ category, minDiscount, search, sortBy, categories }: ClientFiltersProps) {
  const { t } = useTranslation('common');
  const [mounted, setMounted] = useState(false);

  // Only run client-side
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Return a placeholder during SSR to prevent hydration errors
    return <div className="w-full md:w-64 shrink-0" />;
  }

  return (
    <div className="w-full md:w-64 shrink-0">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm sticky top-24">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">{t('common.filter')}</h2>
        
        {/* Category filter */}
        <div className="mb-6">
          <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">{t('common.categories')}</h3>
          <div className="space-y-2">
            <Link
              href={category 
                ? `/products?${new URLSearchParams({
                    ...(search && { search }),
                    ...(sortBy && { sortBy }),
                    ...(minDiscount && { minDiscount }),
                  }).toString()}`
                : '/products'
              }
              className={`block text-sm ${
                !category 
                  ? 'text-primary font-medium' 
                  : 'text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary'
              }`}
            >
              {t('common.all')}
            </Link>
            
            {categories.map((categoryItem: string) => (
              <Link
                key={categoryItem}
                href={`/products?${new URLSearchParams({
                  category: categoryItem,
                  ...(search && { search }),
                  ...(sortBy && { sortBy }),
                  ...(minDiscount && { minDiscount }),
                }).toString()}`}
                className={`block text-sm ${
                  category === categoryItem 
                    ? 'text-primary font-medium' 
                    : 'text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary'
                }`}
              >
                {categoryItem}
              </Link>
            ))}
          </div>
        </div>
        
        {/* Discount filter */}
        <div className="mb-6">
          <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">{t('common.minDiscount')}</h3>
          <div className="space-y-2">
            {[0, 10, 20, 30, 50].map((discount) => (
              <Link
                key={discount}
                href={`/products?${new URLSearchParams({
                  ...(category && { category }),
                  ...(search && { search }),
                  ...(sortBy && { sortBy }),
                  ...(discount > 0 && { minDiscount: discount.toString() }),
                }).toString()}`}
                className={`block text-sm ${
                  (!minDiscount && discount === 0) || minDiscount === discount.toString()
                    ? 'text-primary font-medium' 
                    : 'text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary'
                }`}
              >
                {discount > 0 ? `${discount}% ${t('common.or_more')}` : t('common.any_discount')}
              </Link>
            ))}
          </div>
        </div>
        
        {/* Sort options */}
        <div>
          <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">{t('common.sort')}</h3>
          <div className="space-y-2">
            {[
              { value: 'newest', label: t('common.sortNewest') },
              { value: 'price-asc', label: t('common.sortPriceAsc') },
              { value: 'price-desc', label: t('common.sortPriceDesc') },
              { value: 'discount-desc', label: t('common.sortDiscount') },
            ].map((sortOption) => (
              <Link
                key={sortOption.value}
                href={`/products?${new URLSearchParams({
                  ...(category && { category }),
                  ...(search && { search }),
                  ...(minDiscount && { minDiscount }),
                  ...(sortOption.value !== 'newest' && { sortBy: sortOption.value }),
                }).toString()}`}
                className={`block text-sm ${
                  (!sortBy && sortOption.value === 'newest') || sortBy === sortOption.value
                    ? 'text-primary font-medium' 
                    : 'text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary'
                }`}
              >
                {sortOption.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
} 