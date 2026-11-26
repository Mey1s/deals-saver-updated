import type { Metadata } from 'next';
import Link from 'next/link';
import ProductGrid from '@/components/product/ProductGrid';
import Filters from '@/components/products/Filters';
import Pagination from '@/components/products/Pagination';
import { CategoryAd, ContentAd } from '@/components/ads';
import { buildProductsHref, parseProductFilters, type ProductFilters, type SortOption } from '@/lib/products/filters';
import { getCategoryStats, listProducts } from '@/lib/products/queries';
import styles from './page.module.css';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Newest',
  'discount-desc': 'Biggest discount',
  'price-asc': 'Price: low → high',
  'price-desc': 'Price: high → low',
};

function heading(filters: ProductFilters): string {
  if (filters.search) return `Results for “${filters.search}”`;
  if (filters.category) return filters.category;
  return 'All deals';
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const filters = parseProductFilters(await searchParams);
  const hasFilters = Boolean(filters.search || filters.minDiscount || filters.page > 1);
  return {
    title: heading(filters),
    description: filters.category
      ? `The best ${filters.category} deals on Amazon, sorted by real savings.`
      : 'Browse every live Amazon deal. Filter by category and minimum discount.',
    // Keep filtered/paged variations out of the index; category pages stay indexable.
    robots: hasFilters ? { index: false, follow: true } : undefined,
    alternates: { canonical: buildProductsHref({ category: filters.category }) },
  };
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseProductFilters(await searchParams);
  const [{ products, pagination }, categories] = await Promise.all([listProducts(filters), getCategoryStats()]);

  const first = (pagination.page - 1) * pagination.limit + 1;
  const last = first + products.length - 1;
  const activeChips = [
    filters.search && { label: `“${filters.search}”`, href: buildProductsHref(filters, { search: undefined }) },
    filters.category && { label: filters.category, href: buildProductsHref(filters, { category: undefined }) },
    filters.minDiscount > 0 && {
      label: `${filters.minDiscount}%+ off`,
      href: buildProductsHref(filters, { minDiscount: 0 }),
    },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>The deal shelf</p>
        <h1 className={styles.title}>{heading(filters)}</h1>
        <p className={styles.count} aria-live="polite">
          {pagination.total > 0
            ? `Showing ${first}–${last} of ${pagination.total.toLocaleString('en-US')} deals`
            : 'No deals match right now'}
        </p>
        {activeChips.length > 0 && (
          <ul className={styles.active} aria-label="Active filters">
            {activeChips.map((chip) => (
              <li key={chip.label}>
                <Link href={chip.href} className={styles.activeChip} aria-label={`Remove filter ${chip.label}`}>
                  {chip.label} <span aria-hidden="true">×</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className={styles.clear}>
                Clear all
              </Link>
            </li>
          </ul>
        )}
      </header>

      <div className={styles.layout}>
        <Filters filters={filters} categories={categories} />

        <section className={styles.results} aria-label="Products">
          <nav className={styles.sortBar} aria-label="Sort">
            <span className={styles.sortLabel}>Sort</span>
            {(Object.keys(SORT_LABELS) as SortOption[]).map((sort) => (
              <Link
                key={sort}
                href={buildProductsHref(filters, { sortBy: sort })}
                className={styles.sort}
                aria-current={filters.sortBy === sort ? 'true' : undefined}
                scroll={false}
              >
                {SORT_LABELS[sort]}
              </Link>
            ))}
          </nav>

          {products.length > 0 ? (
            <>
              <CategoryAd />
              <ProductGrid products={products} priorityCount={4} dense />
              <ContentAd />
              <Pagination pagination={pagination} filters={filters} />
            </>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Nothing on this shelf.</p>
              <p>Try a lower minimum discount, another category, or a broader search.</p>
              <Link href="/products" className="btn btn-primary">
                See all deals
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
