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

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (pagination.totalPages <= maxVisiblePages) {
      // Show all pages if total is 5 or less
      for (let i = 1; i <= pagination.totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show 5 pages with current page in the middle when possible
      const startPage = Math.max(1, pagination.page - 2);
      const endPage = Math.min(pagination.totalPages, pagination.page + 2);
      
      if (endPage - startPage < 4) {
        if (startPage === 1) {
          // Near the beginning
          for (let i = 1; i <= Math.min(maxVisiblePages, pagination.totalPages); i++) {
            pages.push(i);
          }
        } else {
          // Near the end
          for (let i = Math.max(1, pagination.totalPages - maxVisiblePages + 1); i <= pagination.totalPages; i++) {
            pages.push(i);
          }
        }
      } else {
        // Current page in the middle
        for (let i = startPage; i <= endPage; i++) {
          pages.push(i);
        }
      }
    }
    
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className={styles.paginationContainer}>
      <nav className={styles.pagination} role="navigation" aria-label="Pagination">
        {/* Previous page */}
        {pagination.hasPrevPage && (
          <Link
            href={createPageUrl(pagination.page - 1)}
            className={styles.pageItem}
            aria-label={`Go to previous page (${pagination.page - 1})`}
          >
            {t('common.previous')}
          </Link>
        )}
        
        {/* Page numbers */}
        {pageNumbers.map((pageNum) => (
          <Link
            key={pageNum}
            href={createPageUrl(pageNum)}
            className={`${styles.pageItem} ${pagination.page === pageNum ? styles.active : ''}`}
            aria-label={`Go to page ${pageNum}`}
            aria-current={pagination.page === pageNum ? 'page' : undefined}
          >
            {pageNum}
          </Link>
        ))}
        
        {/* Next page link */}
        {pagination.hasNextPage && (
          <Link
            href={createPageUrl(pagination.page + 1)}
            className={styles.pageItem}
            aria-label={`Go to next page (${pagination.page + 1})`}
          >
            {t('common.next')}
          </Link>
        )}
      </nav>
    </div>
  );
} 