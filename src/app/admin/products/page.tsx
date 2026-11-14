import Link from 'next/link';
import type { Metadata } from 'next';
import { readCreatorsConfig } from '@/lib/amazon/creatorsApi';
import { ADMIN_SORTS, getAllCategoriesInUse, listAdminProducts, parseAdminProductFilters, type AdminProductFilters } from '@/lib/admin/queries';
import ProductTable from '@/components/admin/ProductTable';
import Pager from '@/components/admin/Pager';
import ui from '@/components/admin/admin-ui.module.css';

export const metadata: Metadata = { title: 'Products' };
export const dynamic = 'force-dynamic';

const SORT_LABELS: Record<keyof typeof ADMIN_SORTS, string> = {
  newest: 'Newest',
  oldest: 'Oldest',
  'discount-desc': 'Biggest discount',
  'price-desc': 'Price: high to low',
  'price-asc': 'Price: low to high',
  stale: 'Oldest price check',
  title: 'Title A–Z',
};

function query(filters: AdminProductFilters, overrides: Partial<AdminProductFilters> = {}) {
  const merged = { ...filters, ...overrides };
  const params = new URLSearchParams();
  if (merged.q) params.set('q', merged.q);
  if (merged.status !== 'all') params.set('status', merged.status);
  if (merged.source !== 'all') params.set('source', merged.source);
  if (merged.category) params.set('category', merged.category);
  if (merged.sort !== 'newest') params.set('sort', merged.sort);
  if (merged.page > 1) params.set('page', String(merged.page));
  const s = params.toString();
  return s ? `?${s}` : '';
}

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Auth is enforced by the admin layout and by every API route this page calls.
  const filters = parseAdminProductFilters(await searchParams);
  const [{ products, total, page, totalPages }, categories] = await Promise.all([listAdminProducts(filters), getAllCategoriesInUse()]);
  const amazonEnabled = !('missing' in readCreatorsConfig());
  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'live', label: 'Live' },
    { key: 'hidden', label: 'Hidden' },
    { key: 'stale', label: 'Stale price' },
  ] as const;

  return (
    <>
      <header className={ui.pageHead}>
        <div>
          <p className={ui.eyebrow}>Catalog</p>
          <h1>Products</h1>
        </div>
        <div className={ui.headActions}>
          <a href={`/api/admin/export/products${query({ ...filters, page: 1 })}`} className="btn btn-ghost" download>
            Export CSV
          </a>
          <Link href="/admin/add-product" className="btn btn-primary">+ Add product</Link>
        </div>
      </header>

      <nav className={ui.tabs} aria-label="Status">
        {tabs.map((tab) => (
          <Link key={tab.key} href={`/admin/products${query(filters, { status: tab.key, page: 1 })}`} aria-current={filters.status === tab.key ? 'page' : undefined}>
            {tab.label}
          </Link>
        ))}
      </nav>

      <form className={ui.filters} method="get" role="search">
        {filters.status !== 'all' && <input type="hidden" name="status" value={filters.status} />}
        <input type="search" name="q" defaultValue={filters.q} placeholder="Search title, ASIN or category" aria-label="Search products" />
        <select name="category" defaultValue={filters.category} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select name="source" defaultValue={filters.source} aria-label="Source">
          <option value="all">Pinned + auto</option>
          <option value="manual">Pinned only</option>
          <option value="amazon">Auto-imported only</option>
        </select>
        <select name="sort" defaultValue={filters.sort} aria-label="Sort">
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-ink">Apply</button>
        {(filters.q || filters.category || filters.source !== 'all' || filters.sort !== 'newest') && (
          <Link href={`/admin/products${query({ ...filters, q: '', category: '', source: 'all', sort: 'newest', page: 1 })}`} className={ui.linkBtn}>
            Reset
          </Link>
        )}
      </form>

      <p className={ui.mutedText}>
        {total} product{total === 1 ? '' : 's'}
        {totalPages > 1 && ` · page ${page} of ${totalPages}`}
      </p>

      {products.length > 0 ? (
        <ProductTable products={products} amazonEnabled={amazonEnabled} />
      ) : (
        <div className={ui.empty}>
          <p>No products match these filters.</p>
          <Link href="/admin/add-product" className="btn btn-primary">Add a product</Link>
        </div>
      )}

      <Pager page={page} totalPages={totalPages} href={(p) => `/admin/products${query(filters, { page: p })}`} />
    </>
  );
}
