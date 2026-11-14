import type { AuditRow } from '@/lib/admin/queries';
import styles from './admin-ui.module.css';

const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });

const LABELS: Record<string, string> = {
  'auth.login': 'signed in',
  'auth.login_failed': 'failed to sign in',
  'auth.logout': 'signed out',
  'auth.sudo_failed': 'entered a wrong password to confirm an action',
  'account.password_changed': 'changed their password',
  'account.sessions_revoked': 'signed out their other sessions',
  'team.admin_added': 'added admin',
  'team.admin_removed': 'removed admin',
  'product.created': 'added product',
  'product.updated': 'edited product',
  'product.deleted': 'deleted product',
  'product.refreshed': 'refreshed price of',
  'product.imported': 'imported products from Amazon',
  'product.bulk': 'ran a bulk action:',
  'subscriber.deleted': 'removed subscriber',
  'sync.run': 'ran the Amazon sync',
  'site.revalidated': 'cleared the site cache',
  'export.downloaded': 'exported',
};

function tone(action: string) {
  if (action === 'auth.login_failed' || action === 'auth.sudo_failed') return 'error';
  if (action.endsWith('deleted') || action.endsWith('removed') || action === 'product.bulk') return 'warn';
  return 'info';
}

function summary(entry: AuditRow): string | null {
  const d = entry.details as Record<string, unknown> | undefined;
  if (!d) return null;
  if (entry.action === 'product.bulk') return `${d.affected ?? 0} affected`;
  if (entry.action === 'product.imported') return `${(d.imported as unknown[])?.length ?? 0} new, ${(d.updated as unknown[])?.length ?? 0} updated`;
  if (entry.action === 'export.downloaded') return `${d.rows} rows`;
  if (typeof d.title === 'string') return d.title.slice(0, 60);
  return null;
}

export default function ActivityList({ entries, compact }: { entries: AuditRow[]; compact?: boolean }) {
  if (entries.length === 0) return <p className={styles.mutedText}>No activity recorded yet.</p>;
  return (
    <ol className={styles.activity}>
      {entries.map((entry) => {
        const extra = summary(entry);
        return (
          <li key={entry._id} data-tone={tone(entry.action)}>
            <p>
              <strong>{entry.actor}</strong> {LABELS[entry.action] ?? entry.action} {entry.target && <code>{entry.target}</code>}
              {extra && <span className={styles.mutedText}> · {extra}</span>}
            </p>
            <small>
              <time dateTime={entry.createdAt}>{dateTime.format(new Date(entry.createdAt))}</time>
              {!compact && entry.ip && <> · {entry.ip}</>}
            </small>
          </li>
        );
      })}
    </ol>
  );
}
