import connectDB from '@/lib/db/connect';
import AuditLogModel from '@/lib/db/models/auditLog';

/** Action names, grouped by area. Used by the activity log filter. */
export const AUDIT_ACTIONS = [
  'auth.login',
  'auth.login_failed',
  'auth.logout',
  'auth.sudo_failed',
  'account.password_changed',
  'account.sessions_revoked',
  'team.admin_added',
  'team.admin_removed',
  'product.created',
  'product.updated',
  'product.deleted',
  'product.refreshed',
  'product.imported',
  'product.bulk',
  'subscriber.deleted',
  'sync.run',
  'site.revalidated',
  'export.downloaded',
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/** Record an event. Never throws: a logging failure must not break the action itself. */
export async function audit(entry: {
  actor: string;
  action: AuditAction;
  target?: string;
  details?: Record<string, unknown>;
  ip?: string;
}): Promise<void> {
  try {
    await connectDB();
    await AuditLogModel.create({
      ...entry,
      actor: entry.actor.slice(0, 254),
      target: entry.target?.slice(0, 300),
      ip: entry.ip?.slice(0, 64),
    });
  } catch (error) {
    console.error('[audit] could not record event:', error instanceof Error ? error.message : error);
  }
}
