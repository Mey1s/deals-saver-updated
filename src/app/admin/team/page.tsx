import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdmins } from '@/lib/admin/queries';
import TeamManager from '@/components/admin/TeamManager';
import ui from '@/components/admin/admin-ui.module.css';

export const metadata: Metadata = { title: 'Team' };
export const dynamic = 'force-dynamic';

export default async function TeamPage() {
  const admin = await requireAdmin();
  if (!admin.ok) redirect('/login?redirect=/admin/team');
  const admins = await listAdmins();
  return (
    <>
      <header className={ui.pageHead}>
        <div>
          <p className={ui.eyebrow}>Access</p>
          <h1>Team</h1>
          <p className={ui.mutedText}>Everyone here has full admin access. Adding or removing someone requires your password.</p>
        </div>
      </header>
      <TeamManager admins={admins} currentId={admin.id} />
    </>
  );
}
