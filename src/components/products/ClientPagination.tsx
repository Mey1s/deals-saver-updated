'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface PaginationInfo {
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface ClientPaginationProps {
  pagination: PaginationInfo;
  createPageUrl: (page: number) => string;
}

export function ClientPagination({ pagination, createPageUrl }: ClientPaginationProps) {
  const { t } = useTranslation('common');
  const [mounted, setMounted] = useState(false);

  // Only run client-side
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Return a placeholder during SSR to prevent hydration errors
    return <div className="mt-8" />;
  }

  return (
    <div className="mt-8 flex justify-center">
      <nav className="flex items-center space-x-2">
        {/* Previous page */}
        {pagination.hasPrevPage && (
          <Link
            href={createPageUrl(pagination.page - 1)}
            className="px-3 py-1 rounded border border-gray-300 dark:border-gray-700 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-white"
          >
            {t('common.previous')}
          </Link>
        )}
        
        {/* Page numbers */}
        <div className="flex space-x-1">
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
                className={`px-3 py-1 rounded text-sm ${
                  pagination.page === pageNum
                    ? 'bg-primary text-white'
                    : 'border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-white'
                }`}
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
            className="px-3 py-1 border border-gray-300 dark:border-gray-700 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-white"
          >
            {t('common.next')}
          </Link>
        )}
      </nav>
    </div>
  );
} 