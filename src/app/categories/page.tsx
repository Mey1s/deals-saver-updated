import type { Metadata } from 'next';
import Link from 'next/link';
import CategoryIcon from '@/components/icons/CategoryIcon';
import { buildProductsHref } from '@/lib/products/filters';
import { getCategoryStats } from '@/lib/products/queries';
import styles from './page.module.css';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Browse Amazon deals by category — electronics, home, toys, beauty and more.',
};

export default async function CategoriesPage() {
  const categories = await getCategoryStats();
  const total = categories.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>The store directory</p>
        <h1 className={styles.title}>
          Pick an <span className="marker">aisle.</span>
        </h1>
        <p className={styles.lede}>
          {total > 0
            ? `${total.toLocaleString('en-US')} live deals across ${categories.length} categories.`
            : 'Categories appear here as soon as deals are added.'}
        </p>
      </header>

      {categories.length > 0 ? (
        <ul className={styles.grid}>
          {categories.map((category, index) => (
            <li key={category.name}>
              <Link href={buildProductsHref({}, { category: category.name })} className={styles.card}>
                <span className={styles.no}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.icon}>
                  <CategoryIcon iconName={category.icon} />
                </span>
                <span className={styles.name}>{category.name}</span>
                <span className={styles.meta}>
                  <span>
                    {category.count} {category.count === 1 ? 'deal' : 'deals'}
                  </span>
                  {category.maxDiscount > 0 && <span className={styles.max}>up to −{category.maxDiscount}%</span>}
                </span>
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>No categories yet.</p>
          <Link href="/" className="btn btn-ghost">
            Back home
          </Link>
        </div>
      )}
    </div>
  );
}
