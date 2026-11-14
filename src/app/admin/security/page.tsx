import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getHealthChecks } from '@/lib/admin/health';
import { listAudit } from '@/lib/admin/queries';
import SecurityForms from '@/components/admin/SecurityForms';
import ActivityList from '@/components/admin/ActivityList';
import ui from '@/components/admin/admin-ui.module.css';

export const metadata: Metadata = { title: 'Security' };
export const dynamic = 'force-dynamic';

const ICON = { ok: '✓', warn: '!', error: '✕' } as const;

export default async function SecurityPage() {
  const admin = await requireAdmin();
  if (!admin.ok) redirect('/login?redirect=/admin/security');
  const checks = getHealthChecks();
  const [mine, failed] = await Promise.all([
    listAudit({ actor: admin.email, action: 'auth.', limit: 6 }),
    listAudit({ action: 'auth.login_failed', limit: 6 }),
  ]);

  return (
    <>
      <header className={ui.pageHead}>
        <div>
          <p className={ui.eyebrow}>Access</p>
          <h1>Security</h1>
          <p className={ui.mutedText}>Signed in as {admin.email}</p>
        </div>
      </header>

      <SecurityForms />

      <section className={ui.card} aria-labelledby="health-heading">
        <h2 id="health-heading">Configuration checks</h2>
        <ul className={ui.checks}>
          {checks.map((check) => (
            <li key={check.label} data-status={check.status}>
              <span aria-hidden="true">{ICON[check.status]}</span>
              <div>
                <strong>{check.label}</strong>
                <p>{check.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={ui.card} aria-labelledby="protections-heading">
        <h2 id="protections-heading">How this dashboard is protected</h2>
        <ul className={ui.protections}>
          <li><strong>Revocable sessions.</strong> Every request re-checks your account, so removed admins and changed passwords take effect immediately.</li>
          <li><strong>Strict cookies.</strong> The session cookie is HttpOnly, SameSite=Strict and Secure in production.</li>
          <li><strong>CSRF protection.</strong> Changes are accepted only from this site, as JSON, which cross-site forms cannot send.</li>
          <li><strong>Password confirmation</strong> for adding or removing admins, changing passwords and bulk deletes.</li>
          <li><strong>Rate limits</strong> on sign-in (per IP and per account), password confirmation and every admin action.</li>
          <li><strong>Audit log</strong> of every change, sign-in and failed sign-in, kept for one year.</li>
          <li><strong>Safe exports.</strong> CSV cells are escaped against spreadsheet formula injection.</li>
        </ul>
      </section>

      <div className={ui.split}>
        <section className={ui.card} aria-labelledby="mine-heading">
          <h2 id="mine-heading">Your recent sign-ins</h2>
          <ActivityList entries={mine.entries} />
        </section>
        <section className={ui.card} aria-labelledby="failed-heading">
          <div className={ui.cardHead}>
            <h2 id="failed-heading">Failed sign-in attempts</h2>
            <Link href="/admin/activity?action=auth.login_failed">All →</Link>
          </div>
          <ActivityList entries={failed.entries} />
        </section>
      </div>
    </>
  );
}
