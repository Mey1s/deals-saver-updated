'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useTheme } from '../ThemeProvider';
import styles from './ClientProductsHeader.module.css';

interface ClientProductsHeaderProps {
  total: number;
  sortBy?: string;
  search?: string;
  category?: string;
}

export function ClientProductsHeader({ total, sortBy, search, category }: ClientProductsHeaderProps) {
  const { t } = useTranslation('common');
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();
  const decodeHtmlEntities = (input?: string) => {
    if (!input) return '';
    return input
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&#x2F;/g, '/');
  };

  // Only run client-side
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Return a placeholder during SSR to prevent hydration errors
    return <div className={styles.header} />;
  }
  
  const headerClass = `${styles.header} ${theme === 'dark' ? styles.dark : ''}`;
  const titleClass = `${styles.title} ${theme === 'dark' ? styles.darkTitle : ''}`;
  const resultsCountClass = `${styles.resultsCount} ${theme === 'dark' ? styles.dark : ''}`;

  return (
    <div className={headerClass}>
      <h1 className={titleClass}>
        {search 
          ? t('common.searchResults', { query: search }) 
          : t('common.allProducts')}
        {category && ` ${t('common.inCategory', { category: decodeHtmlEntities(category) })}`}
        {sortBy && sortBy === 'discount-desc' && ` ${t('common.withHighestDiscount')}`}
      </h1>
      <p className={resultsCountClass}>
        {t('common.showingProducts', { count: total })}
      </p>
    </div>
  );
} 