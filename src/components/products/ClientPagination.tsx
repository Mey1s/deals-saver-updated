'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './ClientPagination.module.css';

interface PaginationInfo {
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface ClientPaginationProps {
  pagination: PaginationInfo;
  searchParams: {
    category?: string;
    minDiscount?: string;
    search?: string;
    sortBy?: string;
  };
}

export function ClientPagination({ pagination, searchParams }: ClientPaginationProps) {
  const { t } = useTranslation('common');
  const [mounted, setMounted] = useState(false);

  // Only run client-side
  useEffect(() => {
    setMounted(true);
  }, []);

  // Create page URL on the client side
  const createPageUrl = (pageNum: number): string => {
    const params = new URLSearchParams();
    
    if (searchParams.category) {
      params.set('category', searchParams.category);
    }
    
    if (searchParams.minDiscount) {
      params.set('minDiscount', searchParams.minDiscount);
    }
    
    if (searchParams.search) {
      params.set('search', searchParams.search);
    }
    
    if (searchParams.sortBy) {
      params.set('sortBy', searchParams.sortBy);
    }
    
    params.set('page', pageNum.toString());
    
    return `/products?${params.toString()}`;
  };

  if (!mounted) {
    // Return a placeholder during SSR to prevent hydration errors
    return <div className={styles.paginationContainer} />;
  }

  return (
    <div className={styles.paginationContainer}>
      <nav className={styles.pagination}>
        {/* Previous page */}
        {pagination.hasPrevPage && (
          <Link
            href={createPageUrl(pagination.page - 1)}
            className={styles.pageItem}
          >
            {t('common.previous')}
          </Link>
        )}
        
        {/* Page numbers */}
        <div className={styles.pagination}>
          {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
            // Show 5 pages max, with current page in the middle if possible
            let pageNum;
            if (pagination.totalPages <= 5) {
              pageNum = i + 1;
            } else {
              const startPage = Math.max(1, pagination.page - 2);
              const endPage = Math.min(pagination.totalPages, pagination.page + 2);
              
              if (endPage - startPage < 4) {
                if (startPage === 1) {
                  pageNum = i + 1;
                } else {
                  pageNum = pagination.totalPages - 4 + i;
                }
              } else {
                pageNum = startPage + i;
              }
            }
            
            return (
              <Link
                key={pageNum}
                href={createPageUrl(pageNum)}
                className={`${styles.pageItem} ${pagination.page === pageNum ? styles.active : ''}`}
              >
                {pageNum}
              </Link>
            );
          })}
        </div>
        
        {/* Next page link */}
        {pagination.hasNextPage && (
          <Link
            href={createPageUrl(pagination.page + 1)}
            className={styles.pageItem}
          >
            {t('common.next')}
          </Link>
        )}
      </nav>
    </div>
  );
} 