import type { Metadata } from 'next';
import { AUDIT_ACTIONS } from '@/lib/admin/audit';
import { listAudit } from '@/lib/admin/queries';
import ActivityList from '@/components/admin/ActivityList';
import Pager from '@/components/admin/Pager';
import ui from '@/components/admin/admin-ui.module.css';

export const metadata: Metadata = { title: 'Activity log' };
export const dynamic = 'force-dynamic';

const GROUPS = [
  { value: '', label: 'Everything' },
  { value: 'auth.', label: 'Sign-ins' },
  { value: 'auth.login_failed', label: 'Failed sign-ins' },
  { value: 'product.', label: 'Products' },
  { value: 'team.', label: 'Team' },
  { value: 'account.', label: 'Account' },
  { value: 'subscriber.', label: 'Subscribers' },
  { value: 'export.', label: 'Exports' },
];

export default async function ActivityPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const allowed = new Set<string>([...AUDIT_ACTIONS, ...GROUPS.map((g) => g.value)]);
  const action = allowed.has(params.action ?? '') ? (params.action ?? '') : '';
  const page = Math.max(1, Number.parseInt(params.page ?? '', 10) || 1);
  const { entries, total, totalPages, page: current } = await listAudit({ action: action || undefined, page });

  return (
    <>
      <header className={ui.pageHead}>
        <div>
          <p className={ui.eyebrow}>Access</p>
          <h1>Activity log</h1>
          <p className={ui.mutedText}>{total} events · kept for one year</p>
        </div>
        <div className={ui.headActions}>
          <a href="/api/admin/export/activity" className="btn btn-ghost" download>Export CSV</a>
        </div>
      </header>

      <nav className={ui.tabs} aria-label="Filter">
        {GROUPS.map((group) => (
          <a key={group.value} href={group.value ? `/admin/activity?action=${group.value}` : '/admin/activity'} aria-current={action === group.value ? 'page' : undefined}>
            {group.label}
          </a>
        ))}
      </nav>

      <section className={ui.card}>
        <ActivityList entries={entries} />
      </section>
      <Pager page={current} totalPages={totalPages} href={(p) => `/admin/activity?${new URLSearchParams({ ...(action ? { action } : {}), page: String(p) })}`} />
    </>
  );
}
