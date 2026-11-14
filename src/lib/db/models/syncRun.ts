import mongoose, { Schema, type Model } from 'mongoose';

/** One run of the Amazon deal sync, shown on the admin dashboard. */
export interface SyncRunRecord {
  trigger: 'cron' | 'admin' | 'cli';
  ok: boolean;
  refreshed: number;
  deactivated: number;
  imported: number;
  updated: number;
  staleHidden: number;
  apiCalls: number;
  errors: string[];
  timedOut: boolean;
  durationMs: number;
  createdAt: Date;
}

const SyncRunSchema = new Schema<SyncRunRecord>(
  {
    trigger: { type: String, enum: ['cron', 'admin', 'cli'], required: true },
    ok: { type: Boolean, required: true },
    refreshed: Number,
    deactivated: Number,
    imported: Number,
    updated: Number,
    staleHidden: Number,
    apiCalls: Number,
    errors: { type: [String], default: [] },
    timedOut: Boolean,
    durationMs: Number,
  },
  { timestamps: { createdAt: true, updatedAt: false }, suppressReservedKeysWarning: true }
);

// Keep 90 days of history.
SyncRunSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 3600 });

const SyncRunModel: Model<SyncRunRecord> =
  (mongoose.models.SyncRun as Model<SyncRunRecord>) || mongoose.model<SyncRunRecord>('SyncRun', SyncRunSchema, 'sync_runs');

export default SyncRunModel;
