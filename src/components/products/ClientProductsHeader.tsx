'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';

interface ClientProductsHeaderProps {
  total: number;
  sortBy?: string;
  search?: string;
  category?: string;
}

export function ClientProductsHeader({ total, sortBy, search, category }: ClientProductsHeaderProps) {
  const { t } = useTranslation('common');
  const [mounted, setMounted] = useState(false);

  // Only run client-side
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Return a placeholder during SSR to prevent hydration errors
    return <div className="mb-6" />;
  }

  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        {search 
          ? t('common.searchResults', { query: search }) 
          : t('common.allProducts')}
        {category && ` ${t('common.inCategory', { category: category })}`}
        {sortBy && sortBy === 'discount-desc' && ` ${t('common.withHighestDiscount')}`}
      </h1>
      <p className="text-gray-500 dark:text-white">
        {t('common.showingProducts', { count: total })}
      </p>
    </div>
  );
} 