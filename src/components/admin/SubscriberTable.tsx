'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminFetch } from './adminFetch';
import { useConfirm } from './PasswordDialog';
import styles from './admin-ui.module.css';

const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

export default function SubscriberTable({ subscribers }: { subscribers: { _id: string; email: string; createdAt: string }[] }) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function remove(sub: { _id: string; email: string }) {
    const ok = await confirm({
      title: 'Remove subscriber?',
      body: `${sub.email} will stop receiving the newsletter. Use this for unsubscribe or data-deletion requests.`,
      confirmLabel: 'Remove',
      danger: true,
    });
    if (ok === null) return;
    setBusy(sub._id);
    try {
      const data = await adminFetch(`/api/admin/subscribers/${sub._id}`, 'DELETE');
      setNotice({ text: data.message ?? 'Removed' });
      router.refresh();
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Failed', error: true });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {notice && <p className={notice.error ? styles.errorNote : styles.okNote} role="status">{notice.text}</p>}
      <div className={styles.tableWrap}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th scope="col">Email</th>
              <th scope="col">Subscribed</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {subscribers.map((sub) => (
              <tr key={sub._id}>
                <td>{sub.email}</td>
                <td className={styles.mutedText}>{date.format(new Date(sub.createdAt))}</td>
                <td>
                  <div className={styles.rowActions}>
                    <button type="button" className={styles.dangerLink} disabled={busy === sub._id} onClick={() => remove(sub)}>
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {dialog}
    </>
  );
}
