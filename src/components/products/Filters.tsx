import Link from 'next/link';
import { buildProductsHref, DISCOUNT_STEPS, type ProductFilters } from '@/lib/products/filters';
import type { CategoryStat } from '@/lib/products/queries';
import styles from './Filters.module.css';

interface FiltersProps {
  filters: ProductFilters;
  categories: CategoryStat[];
}

function FilterGroups({ filters, categories }: FiltersProps) {
  return (
    <>
      <section className={styles.group} aria-labelledby="filter-discount">
        <h2 id="filter-discount" className={styles.heading}>
          Minimum discount
        </h2>
        <div className={styles.chips}>
          {DISCOUNT_STEPS.map((step) => (
            <Link
              key={step}
              href={buildProductsHref(filters, { minDiscount: step })}
              className={styles.chip}
              aria-current={filters.minDiscount === step ? 'true' : undefined}
              scroll={false}
            >
              {step === 0 ? 'Any' : `${step}%+`}
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.group} aria-labelledby="filter-category">
        <h2 id="filter-category" className={styles.heading}>
          Category
        </h2>
        <ul className={styles.list}>
          <li>
            <Link
              href={buildProductsHref(filters, { category: undefined })}
              className={styles.option}
              aria-current={!filters.category ? 'true' : undefined}
              scroll={false}
            >
              <span>All categories</span>
            </Link>
          </li>
          {categories.map((category) => (
            <li key={category.name}>
              <Link
                href={buildProductsHref(filters, { category: category.name })}
                className={styles.option}
                aria-current={filters.category === category.name ? 'true' : undefined}
                scroll={false}
              >
                <span>{category.name}</span>
                <span className={styles.count}>{category.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default function Filters(props: FiltersProps) {
  return (
    <>
      <aside className={styles.sidebar} aria-label="Filters">
        <FilterGroups {...props} />
      </aside>

      {/* Mobile: native disclosure, works without JavaScript */}
      <details className={styles.mobile}>
        <summary className={styles.summary}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          Filters
        </summary>
        <div className={styles.mobilePanel}>
          <FilterGroups {...props} />
        </div>
      </details>
    </>
  );
}
