import connectDB from '@/lib/db/connect';
import SyncRunModel, { type SyncRunRecord } from '@/lib/db/models/syncRun';
import { syncDeals, type SyncOptions, type SyncReport } from './sync';

/** Run the full sync and store the outcome for the admin dashboard. Never throws. */
export async function runAndRecordSync(trigger: SyncRunRecord['trigger'], opts: SyncOptions = {}): Promise<SyncReport & { ok: boolean }> {
  const started = Date.now();
  let report: SyncReport;
  try {
    report = await syncDeals(opts);
  } catch (error) {
    report = {
      refreshed: 0,
      deactivated: 0,
      imported: 0,
      updated: 0,
      skipped: 0,
      staleHidden: 0,
      apiCalls: 0,
      errors: [error instanceof Error ? error.message : String(error)],
      timedOut: false,
      durationMs: Date.now() - started,
    };
  }
  const ok = report.errors.length === 0 || report.refreshed + report.imported + report.updated > 0;

  try {
    await connectDB();
    await SyncRunModel.create({ trigger, ok, ...report, errors: report.errors.slice(0, 20) });
  } catch (error) {
    console.error('[deals-sync] could not record run:', error instanceof Error ? error.message : error);
  }
  return { ...report, ok };
}

export async function getRecentSyncRuns(limit = 5) {
  try {
    await connectDB();
    const runs = await SyncRunModel.find({}).sort({ createdAt: -1 }).limit(limit).lean();
    return JSON.parse(JSON.stringify(runs)) as (SyncRunRecord & { _id: string; createdAt: string })[];
  } catch {
    return [];
  }
}
