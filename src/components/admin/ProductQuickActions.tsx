'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminFetch } from './adminFetch';
import { useConfirm } from './PasswordDialog';
import styles from './admin-ui.module.css';

export default function ProductQuickActions({ asin, live, pinned, amazonEnabled }: { asin: string; live: boolean; pinned: boolean; amazonEnabled: boolean }) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);

  async function run(fn: () => Promise<{ message?: string }>, after?: () => void) {
    setBusy(true);
    setNotice(null);
    try {
      const data = await fn();
      setNotice({ text: data.message ?? 'Done' });
      if (after) after();
      else router.refresh();
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Failed', error: true });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    const ok = await confirm({ title: 'Delete this product?', body: 'It is removed from the database permanently.', confirmLabel: 'Delete', danger: true });
    if (ok === null) return;
    await run(() => adminFetch(`/api/admin/products/${asin}`, 'DELETE'), () => router.replace('/admin/products'));
  }

  return (
    <div className={styles.quickBar}>
      <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => run(() => adminFetch(`/api/admin/products/${asin}`, 'PATCH', { isActive: !live }))}>
        {live ? 'Hide from store' : 'Show in store'}
      </button>
      <button
        type="button"
        className="btn btn-ghost"
        disabled={busy}
        title={pinned ? 'Let the daily sync manage it (hidden when the deal ends)' : 'Keep listed when the deal ends'}
        onClick={() => run(() => adminFetch('/api/admin/products/bulk', 'POST', { action: pinned ? 'unpin' : 'pin', asins: [asin] }))}
      >
        {pinned ? 'Unpin' : 'Pin'}
      </button>
      {amazonEnabled && (
        <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => run(() => adminFetch(`/api/admin/products/${asin}/refresh`, 'POST'))}>
          Refresh price from Amazon
        </button>
      )}
      <button type="button" className={`btn ${styles.dangerBtn}`} disabled={busy} onClick={remove}>
        Delete
      </button>
      {notice && <span className={notice.error ? styles.errorText : styles.okText} role="status">{notice.text}</span>}
      {dialog}
    </div>
  );
}
