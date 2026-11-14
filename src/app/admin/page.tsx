import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { formatPrice, productHref } from '@/lib/products/format';
import { getCategoryStats, getNewestProducts } from '@/lib/products/queries';
import { readCreatorsConfig } from '@/lib/amazon/creatorsApi';
import { getRecentSyncRuns } from '@/lib/amazon/runSync';
import { getOverview, listAudit } from '@/lib/admin/queries';
import { getHealthChecks } from '@/lib/admin/health';
import SyncButton from '@/components/admin/SyncButton';
import ActionButton from '@/components/admin/ActionButton';
import ActivityList from '@/components/admin/ActivityList';
import ui from '@/components/admin/admin-ui.module.css';

const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });

export const dynamic = 'force-dynamic';

function greeting() {
  const hour = new Date().getUTCHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

export default async function AdminPage() {
  const admin = await requireAdmin();
  if (!admin.ok) redirect('/login?redirect=/admin');

  const [overview, recent, categories, runs, activity] = await Promise.all([
    getOverview(),
    getNewestProducts(6),
    getCategoryStats(),
    getRecentSyncRuns(5),
    listAudit({ limit: 8 }),
  ]);
  const apiConfig = readCreatorsConfig();
  const missing = 'missing' in apiConfig ? apiConfig.missing : [];
  const problems = getHealthChecks().filter((c) => c.status === 'error');
  const maxDaily = Math.max(1, ...overview.daily.map((d) => d.count));
  const maxCategory = Math.max(1, ...categories.map((c) => c.count));

  const attention = [
    overview.stale > 0 && { href: '/admin/products?status=stale', text: `${overview.stale} live products have prices older than 24 h`, tone: 'warn' },
    overview.hidden > 0 && { href: '/admin/products?status=hidden', text: `${overview.hidden} products are hidden from the store`, tone: 'info' },
    overview.missingImages > 0 && { href: '/admin/products', text: `${overview.missingImages} products have no image`, tone: 'warn' },
    overview.failedLogins24h >= 5 && { href: '/admin/activity?action=auth.login_failed', text: `${overview.failedLogins24h} failed sign-ins in the last 24 h`, tone: 'error' },
    ...problems.map((p) => ({ href: '/admin/security', text: `${p.label}: ${p.detail}`, tone: 'error' })),
  ].filter(Boolean) as { href: string; text: string; tone: string }[];

  return (
    <>
      <header className={ui.pageHead}>
        <div>
          <p className={ui.eyebrow}>{greeting()}, {admin.name.split(' ')[0] || 'admin'}</p>
          <h1>Overview</h1>
        </div>
        <div className={ui.headActions}>
          <ActionButton url="/api/admin/cache" label="Clear site cache" busyLabel="Clearing…" />
          <Link href="/admin/import" className="btn btn-ghost">Import</Link>
          <Link href="/admin/add-product" className="btn btn-primary">+ Add product</Link>
        </div>
      </header>

      <dl className={ui.stats}>
        <Link href="/admin/products?status=live">
          <dt>Live deals</dt>
          <dd>{overview.live}</dd>
          <small>{overview.addedThisWeek} added this week</small>
        </Link>
        <Link href="/admin/products?status=hidden">
          <dt>Hidden</dt>
          <dd>{overview.hidden}</dd>
          <small>of {overview.total} total</small>
        </Link>
        <Link href="/admin/products?sort=discount-desc">
          <dt>Avg. discount</dt>
          <dd>{overview.averageDiscount}%</dd>
          <small>{overview.manual} pinned · {overview.amazon} auto</small>
        </Link>
        <Link href="/admin/subscribers">
          <dt>Subscribers</dt>
          <dd>{overview.subscribers}</dd>
          <small>+{overview.subscribersThisWeek} this week</small>
        </Link>
      </dl>

      {attention.length > 0 && (
        <section className={ui.card} aria-labelledby="attention-heading">
          <h2 id="attention-heading">Needs attention</h2>
          <ul className={ui.attention}>
            {attention.map((item) => (
              <li key={item.text} data-tone={item.tone}>
                <Link href={item.href}>{item.text} →</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={ui.card} aria-labelledby="sync-heading">
        <div className={ui.cardHead}>
          <div>
            <h2 id="sync-heading">Amazon deal sync</h2>
            <p className={ui.mutedText}>Imports discounted products and refreshes prices daily at 06:00 UTC.</p>
          </div>
          <SyncButton disabled={missing.length > 0} />
        </div>
        {missing.length > 0 ? (
          <p className={ui.warnNote}>Not configured. Set {missing.join(', ')} in the environment (see README → Deal automation).</p>
        ) : runs.length === 0 ? (
          <p className={ui.mutedText}>No sync has run yet.</p>
        ) : (
          <div className={ui.tableWrap}>
            <table className={ui.dataTable}>
              <thead>
                <tr>
                  <th>When (UTC)</th>
                  <th>Trigger</th>
                  <th>New</th>
                  <th>Updated</th>
                  <th>Hidden</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run._id}>
                    <td>{dateTime.format(new Date(run.createdAt))}</td>
                    <td>{run.trigger}</td>
                    <td className={ui.mono}>{run.imported}</td>
                    <td className={ui.mono}>{run.updated + run.refreshed}</td>
                    <td className={ui.mono}>{run.deactivated + run.staleHidden}</td>
                    <td title={run.errors.join('\n')}>
                      <span className={`${ui.pill} ${run.ok ? ui.pillLive : ui.pillHidden}`}>
                        {run.ok ? (run.errors.length ? `ok · ${run.errors.length} warnings` : 'ok') : 'failed'}
                        {run.timedOut && ' (partial)'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className={ui.split}>
        <section className={ui.card} aria-labelledby="added-heading">
          <h2 id="added-heading">Products added, last 14 days</h2>
          <div className={ui.spark} role="img" aria-label={`Products added per day: ${overview.daily.map((d) => `${d.date} ${d.count}`).join(', ')}`}>
            {overview.daily.map((day) => (
              <span key={day.date} title={`${day.date}: ${day.count}`} style={{ height: `${Math.max(4, (day.count / maxDaily) * 100)}%` }} data-empty={day.count === 0} />
            ))}
          </div>
          <div className={ui.sparkAxis}>
            <span>{overview.daily[0]?.date.slice(5)}</span>
            <span>today</span>
          </div>
        </section>

        <section className={ui.card} aria-labelledby="cat-heading">
          <h2 id="cat-heading">Live deals by category</h2>
          {categories.length > 0 ? (
            <ul className={ui.bars}>
              {categories.slice(0, 8).map((category) => (
                <li key={category.name}>
                  <Link href={`/admin/products?category=${encodeURIComponent(category.name)}`}>{category.name}</Link>
                  <span className={ui.barTrack}>
                    <span className={ui.barFill} style={{ width: `${(category.count / maxCategory) * 100}%` }} />
                  </span>
                  <span className={ui.mono}>{category.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={ui.mutedText}>Categories appear once products are added.</p>
          )}
        </section>
      </div>

      <div className={ui.split}>
        <section className={ui.card} aria-labelledby="recent-heading">
          <div className={ui.cardHead}>
            <h2 id="recent-heading">Recently added</h2>
            <Link href="/admin/products">All products →</Link>
          </div>
          {recent.length > 0 ? (
            <ul className={ui.simpleList}>
              {recent.map((product) => (
                <li key={product._id}>
                  <Link href={`/admin/products/${product.asin}`}>{product.title}</Link>
                  <span className={ui.mono}>
                    {formatPrice(product.price)} · {product.discount}%
                  </span>
                  <Link href={productHref(product)} target="_blank" rel="noopener" aria-label="View in store">↗</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={ui.mutedText}>No products yet. Add the first one.</p>
          )}
        </section>

        <section className={ui.card} aria-labelledby="activity-heading">
          <div className={ui.cardHead}>
            <h2 id="activity-heading">Recent activity</h2>
            <Link href="/admin/activity">Full log →</Link>
          </div>
          <ActivityList entries={activity.entries} compact />
        </section>
      </div>
    </>
  );
}
