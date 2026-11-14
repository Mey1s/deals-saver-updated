import { revalidatePath } from 'next/cache';
import { adminRoute, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';
import { runAndRecordSync } from '@/lib/amazon/runSync';

/** "Sync now" button on the admin dashboard. */
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

let running = false;

export const POST = adminRoute(
  async ({ admin, ip }) => {
    if (running) return json({ message: 'A sync is already running' }, 409);
    running = true;
    try {
      const report = await runAndRecordSync('admin', { deadline: Date.now() + (maxDuration - 45) * 1000 });
      await audit({
        actor: admin.email,
        action: 'sync.run',
        details: { ok: report.ok, imported: report.imported, updated: report.updated + report.refreshed },
        ip,
      });
      revalidatePath('/', 'layout');
      return json(report, report.ok ? 200 : 502);
    } finally {
      running = false;
    }
  },
  { limit: 3 }
);
