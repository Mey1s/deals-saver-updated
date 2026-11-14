import type { Metadata } from 'next';
import Link from 'next/link';
import { listSubscribers } from '@/lib/admin/queries';
import SubscriberTable from '@/components/admin/SubscriberTable';
import Pager from '@/components/admin/Pager';
import ui from '@/components/admin/admin-ui.module.css';

export const metadata: Metadata = { title: 'Subscribers' };
export const dynamic = 'force-dynamic';

export default async function SubscribersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const q = (params.q ?? '').trim().slice(0, 100);
  const { subscribers, total, page, totalPages } = await listSubscribers(q, Math.max(1, Number.parseInt(params.page ?? '', 10) || 1));
  const href = (p: number) => `/admin/subscribers?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <>
      <header className={ui.pageHead}>
        <div>
          <p className={ui.eyebrow}>Audience</p>
          <h1>Newsletter subscribers</h1>
          <p className={ui.mutedText}>{total} subscriber{total === 1 ? '' : 's'}{q && ` matching “${q}”`}</p>
        </div>
        <div className={ui.headActions}>
          <a href="/api/admin/export/subscribers" className="btn btn-ghost" download>Export CSV</a>
        </div>
      </header>

      <form className={ui.filters} method="get" role="search">
        <input type="search" name="q" defaultValue={q} placeholder="Search by email" aria-label="Search subscribers" />
        <button type="submit" className="btn btn-ink">Search</button>
        {q && <Link href="/admin/subscribers" className={ui.linkBtn}>Reset</Link>}
      </form>

      {subscribers.length > 0 ? <SubscriberTable subscribers={subscribers} /> : <div className={ui.empty}><p>No subscribers yet.</p></div>}
      <Pager page={page} totalPages={totalPages} href={href} />
      <p className={ui.mutedText}>Exports contain personal data. Store them securely and delete them when you are done.</p>
    </>
  );
}
