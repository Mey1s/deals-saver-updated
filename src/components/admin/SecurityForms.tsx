'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { adminFetch } from './adminFetch';
import { useConfirm } from './PasswordDialog';
import PasswordStrength from './PasswordStrength';
import styles from './admin-ui.module.css';

export default function SecurityForms() {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [form, setForm] = useState({ password: '', newPassword: '', repeat: '' });
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    if (form.newPassword !== form.repeat) {
      setNotice({ text: 'The new passwords do not match', error: true });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const data = await adminFetch('/api/admin/account/password', 'POST', { password: form.password, newPassword: form.newPassword });
      setNotice({ text: data.message ?? 'Password changed' });
      setForm({ password: '', newPassword: '', repeat: '' });
      router.refresh();
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Failed', error: true });
    } finally {
      setBusy(false);
    }
  }

  async function signOutOthers() {
    const ok = await confirm({
      title: 'Sign out everywhere else?',
      body: 'Every other browser and device signed in to your account is signed out. You stay signed in here.',
      confirmLabel: 'Sign out other sessions',
    });
    if (ok === null) return;
    setBusy(true);
    try {
      const data = await adminFetch('/api/admin/account/sessions', 'POST');
      setNotice({ text: data.message ?? 'Done' });
      router.refresh();
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Failed', error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.split}>
      <form className={styles.card} onSubmit={changePassword}>
        <h2>Change password</h2>
        <label className={styles.field}>
          <span>Current password</span>
          <input type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <label className={styles.field}>
          <span>New password</span>
          <input type="password" required minLength={12} autoComplete="new-password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
          <PasswordStrength password={form.newPassword} />
        </label>
        <label className={styles.field}>
          <span>Repeat new password</span>
          <input type="password" required autoComplete="new-password" value={form.repeat} onChange={(e) => setForm({ ...form, repeat: e.target.value })} />
        </label>
        <button type="submit" className="btn btn-primary" disabled={busy}>Change password</button>
        <small className={styles.mutedText}>Changing your password signs out all your other sessions.</small>
      </form>

      <div className={styles.card}>
        <h2>Sessions</h2>
        <p className={styles.mutedText}>
          Lost a laptop, or signed in on a shared computer? End every session except this one. Sessions otherwise expire after 7 days.
        </p>
        <button type="button" className="btn btn-ink" disabled={busy} onClick={signOutOthers}>Sign out everywhere else</button>
        {notice && <p className={notice.error ? styles.errorNote : styles.okNote} role="status">{notice.text}</p>}
      </div>
      {dialog}
    </div>
  );
}
