import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import AdminNav from '@/components/admin/AdminNav';
import CommandPalette from '@/components/admin/CommandPalette';
import styles from '@/components/admin/admin-ui.module.css';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin' },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = 'force-dynamic';

/**
 * Shell for admin pages. Signs out non-admins here, and each page and API
 * route checks again (layouts are not re-run on every client navigation).
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  if (!admin.ok) redirect('/login?redirect=/admin');

  return (
    <div className={styles.shell}>
      <AdminNav name={admin.name || admin.email} />
      <main className={styles.main} id="admin-main">
        {children}
      </main>
      <CommandPalette />
    </div>
  );
}
