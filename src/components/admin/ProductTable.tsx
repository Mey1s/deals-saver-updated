'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORY_NAMES } from '@/constants/categories';
import type { AdminProductRow } from '@/lib/admin/queries';
import { formatPrice, primaryImage, productHref } from '@/lib/products/format';
import { adminFetch } from './adminFetch';
import { useConfirm } from './PasswordDialog';
import styles from './admin-ui.module.css';

const STALE_MS = 24 * 3_600_000;
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

function ago(iso?: string): string {
  if (!iso) return 'never';
  const hours = (new Date(iso).getTime() - Date.now()) / 3_600_000;
  return Math.abs(hours) < 1 ? relative.format(Math.round(hours * 60), 'minute') : Math.abs(hours) < 48 ? relative.format(Math.round(hours), 'hour') : relative.format(Math.round(hours / 24), 'day');
}

export default function ProductTable({ products, amazonEnabled }: { products: AdminProductRow[]; amazonEnabled: boolean }) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [bulkCategory, setBulkCategory] = useState('');

  const allSelected = products.length > 0 && products.every((p) => selected.has(p.asin));
  const toggle = (asin: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(asin)) next.delete(asin);
      else next.add(asin);
      return next;
    });

  async function act(key: string, run: () => Promise<{ message?: string }>) {
    setBusy(key);
    setNotice(null);
    try {
      const data = await run();
      setNotice({ text: data.message ?? 'Done' });
      router.refresh();
      return true;
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Failed', error: true });
      return false;
    } finally {
      setBusy(null);
    }
  }

  async function bulk(action: 'show' | 'hide' | 'delete' | 'category' | 'pin' | 'unpin') {
    const asins = [...selected];
    let password: string | undefined;
    if (action === 'delete') {
      const answer = await confirm({
        title: `Delete ${asins.length} product${asins.length === 1 ? '' : 's'}?`,
        body: 'They are removed from the database permanently. To take them off the store temporarily, hide them instead.',
        confirmLabel: 'Delete permanently',
        danger: true,
        needsPassword: true,
      });
      if (answer === null) return;
      password = answer;
    }
    const ok = await act(`bulk-${action}`, () =>
      adminFetch('/api/admin/products/bulk', 'POST', { action, asins, category: bulkCategory, password })
    );
    if (ok) setSelected(new Set());
  }

  async function remove(product: AdminProductRow) {
    const answer = await confirm({
      title: 'Delete this product?',
      body: `“${product.title.slice(0, 80)}” is removed permanently.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (answer === null) return;
    await act(`del-${product.asin}`, () => adminFetch(`/api/admin/products/${product.asin}`, 'DELETE'));
  }

  return (
    <>
      {selected.size > 0 && (
        <div className={styles.bulkBar} role="region" aria-label="Bulk actions">
          <strong>{selected.size} selected</strong>
          <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => bulk('show')}>Show</button>
          <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => bulk('hide')}>Hide</button>
          <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => bulk('pin')} title="Keep listed when the deal ends; the sync never rewrites the text">Pin</button>
          <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => bulk('unpin')} title="Let the sync manage it like an auto-imported deal">Unpin</button>
          <span className={styles.inline}>
            <select value={bulkCategory} onChange={(e) => setBulkCategory(e.target.value)} aria-label="New category">
              <option value="">Move to category…</option>
              {CATEGORY_NAMES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            <button type="button" className="btn btn-ghost" disabled={!!busy || !bulkCategory} onClick={() => bulk('category')}>Apply</button>
          </span>
          <button type="button" className={`btn ${styles.dangerBtn}`} disabled={!!busy} onClick={() => bulk('delete')}>Delete…</button>
          <button type="button" className={styles.linkBtn} onClick={() => setSelected(new Set())}>Clear</button>
        </div>
      )}

      {notice && (
        <p className={notice.error ? styles.errorNote : styles.okNote} role={notice.error ? 'alert' : 'status'}>
          {notice.text}
        </p>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th scope="col" className={styles.checkCol}>
                <input
                  type="checkbox"
                  aria-label="Select all on this page"
                  checked={allSelected}
                  onChange={() => setSelected(allSelected ? new Set() : new Set(products.map((p) => p.asin)))}
                />
              </th>
              <th scope="col">Product</th>
              <th scope="col">Price</th>
              <th scope="col">Off</th>
              <th scope="col">Status</th>
              <th scope="col">Price checked</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const live = product.isActive !== false;
              const stale = live && (!product.priceUpdatedAt || Date.now() - new Date(product.priceUpdatedAt).getTime() > STALE_MS);
              return (
                <tr key={product.asin} className={selected.has(product.asin) ? styles.rowSelected : undefined}>
                  <td className={styles.checkCol}>
                    <input type="checkbox" aria-label={`Select ${product.title}`} checked={selected.has(product.asin)} onChange={() => toggle(product.asin)} />
                  </td>
                  <td>
                    <div className={styles.productCell}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={primaryImage(product)} alt="" width={44} height={44} loading="lazy" referrerPolicy="no-referrer" />
                      <div>
                        <Link href={`/admin/products/${product.asin}`} className={styles.productTitle}>{product.title}</Link>
                        <small>
                          <code>{product.asin}</code> · {product.category} · {product.source === 'amazon' ? 'auto' : 'pinned'}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td className={styles.mono}>
                    {formatPrice(product.price)}
                    {product.originalPrice ? <s className={styles.was}>{formatPrice(product.originalPrice)}</s> : null}
                  </td>
                  <td className={styles.mono}>{product.discount}%</td>
                  <td>
                    <span className={`${styles.pill} ${live ? styles.pillLive : styles.pillHidden}`}>{live ? 'Live' : 'Hidden'}</span>
                  </td>
                  <td className={stale ? styles.staleText : styles.mutedText} title={product.priceUpdatedAt}>
                    {ago(product.priceUpdatedAt)}
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        disabled={!!busy}
                        onClick={() => act(`vis-${product.asin}`, () => adminFetch(`/api/admin/products/${product.asin}`, 'PATCH', { isActive: !live }))}
                      >
                        {live ? 'Hide' : 'Show'}
                      </button>
                      {amazonEnabled && (
                        <button
                          type="button"
                          disabled={!!busy}
                          aria-busy={busy === `ref-${product.asin}`}
                          onClick={() => act(`ref-${product.asin}`, () => adminFetch(`/api/admin/products/${product.asin}/refresh`, 'POST'))}
                        >
                          {busy === `ref-${product.asin}` ? '…' : 'Refresh'}
                        </button>
                      )}
                      <Link href={`/admin/products/${product.asin}`}>Edit</Link>
                      {live && <Link href={productHref(product)} target="_blank" rel="noopener">View ↗</Link>}
                      <button type="button" className={styles.dangerLink} disabled={!!busy} onClick={() => remove(product)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {dialog}
    </>
  );
}
