'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { adminFetch } from './adminFetch';
import { useConfirm } from './PasswordDialog';
import PasswordStrength from './PasswordStrength';
import styles from './admin-ui.module.css';

const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });

interface Admin {
  _id: string;
  email: string;
  name: string;
  createdAt: string;
  lastLoginAt?: string;
}

export default function TeamManager({ admins, currentId }: { admins: Admin[]; currentId: string }) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [form, setForm] = useState({ name: '', email: '', newPassword: '' });
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<{ message?: string }>) {
    setBusy(true);
    setNotice(null);
    try {
      const data = await fn();
      setNotice({ text: data.message ?? 'Done' });
      router.refresh();
      return true;
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Failed', error: true });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    const password = await confirm({
      title: `Give ${form.email} admin access?`,
      body: 'They will be able to change every product, export subscribers and manage the team.',
      confirmLabel: 'Add admin',
      needsPassword: true,
    });
    if (password === null) return;
    if (await run(() => adminFetch('/api/admin/team', 'POST', { ...form, password }))) setForm({ name: '', email: '', newPassword: '' });
  }

  async function remove(admin: Admin) {
    const password = await confirm({
      title: `Remove ${admin.email}?`,
      body: 'Their admin access ends immediately and they are signed out of every device.',
      confirmLabel: 'Remove access',
      danger: true,
      needsPassword: true,
    });
    if (password === null) return;
    await run(() => adminFetch(`/api/admin/team/${admin._id}`, 'DELETE', { password }));
  }

  return (
    <>
      {notice && <p className={notice.error ? styles.errorNote : styles.okNote} role="status">{notice.text}</p>}
      <div className={styles.tableWrap}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th scope="col">Admin</th>
              <th scope="col">Added</th>
              <th scope="col">Last sign-in</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {admins.map((admin) => (
              <tr key={admin._id}>
                <td>
                  <strong>{admin.name}</strong> {admin._id === currentId && <span className={styles.pill}>You</span>}
                  <small className={styles.block}>{admin.email}</small>
                </td>
                <td className={styles.mutedText}>{date.format(new Date(admin.createdAt))}</td>
                <td className={styles.mutedText}>{admin.lastLoginAt ? date.format(new Date(admin.lastLoginAt)) : 'Never'}</td>
                <td>
                  <div className={styles.rowActions}>
                    {admin._id !== currentId && (
                      <button type="button" className={styles.dangerLink} disabled={busy} onClick={() => remove(admin)}>
                        Remove
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className={styles.card} onSubmit={add}>
        <h2>Add an admin</h2>
        <div className={styles.formRow}>
          <label className={styles.field}>
            <span>Name</span>
            <input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className={styles.field}>
            <span>Email</span>
            <input type="email" required maxLength={254} autoComplete="off" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
        </div>
        <label className={styles.field}>
          <span>Temporary password</span>
          <input
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          />
          <PasswordStrength password={form.newPassword} />
          <small>Share it privately. Ask them to change it from Security after their first sign-in.</small>
        </label>
        <button type="submit" className="btn btn-primary" disabled={busy}>Add admin</button>
      </form>
      {dialog}
    </>
  );
}
