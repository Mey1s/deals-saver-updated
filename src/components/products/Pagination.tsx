import Link from 'next/link';
import { buildProductsHref, type ProductFilters } from '@/lib/products/filters';
import type { Pagination as PaginationInfo } from '@/lib/products/queries';
import styles from './Pagination.module.css';

/** Page numbers with ellipses, e.g. 1 … 4 5 [6] 7 8 … 20 */
function pageWindow(current: number, total: number): (number | 'gap')[] {
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const result: (number | 'gap')[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push('gap');
    result.push(page);
  });
  return result;
}

export default function Pagination({ pagination, filters }: { pagination: PaginationInfo; filters: ProductFilters }) {
  if (pagination.totalPages <= 1) return null;
  const href = (page: number) => buildProductsHref(filters, { page });

  return (
    <nav className={styles.nav} aria-label="Pagination">
      {pagination.hasPrevPage ? (
        <Link href={href(pagination.page - 1)} className={styles.step} rel="prev">
          ← Prev
        </Link>
      ) : (
        <span className={styles.step} aria-disabled="true">
          ← Prev
        </span>
      )}

      <ol className={styles.pages}>
        {pageWindow(pagination.page, pagination.totalPages).map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} className={styles.gap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={href(item)}
                className={styles.page}
                aria-current={item === pagination.page ? 'page' : undefined}
                aria-label={`Page ${item}`}
              >
                {item}
              </Link>
            </li>
          )
        )}
      </ol>

      {pagination.hasNextPage ? (
        <Link href={href(pagination.page + 1)} className={styles.step} rel="next">
          Next →
        </Link>
      ) : (
        <span className={styles.step} aria-disabled="true">
          Next →
        </span>
      )}
    </nav>
  );
}
