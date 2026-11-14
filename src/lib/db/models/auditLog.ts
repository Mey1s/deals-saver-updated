import mongoose, { Schema, type Model } from 'mongoose';

/** One security-relevant event: every admin mutation, sign-in and sign-in failure. */
export interface AuditLogRecord {
  actor: string;
  action: string;
  target?: string;
  details?: Record<string, unknown>;
  ip?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<AuditLogRecord>(
  {
    actor: { type: String, required: true },
    action: { type: String, required: true },
    target: String,
    details: Schema.Types.Mixed,
    ip: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Keep one year of history.
AuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 3600 });
AuditLogSchema.index({ action: 1, createdAt: -1 });
AuditLogSchema.index({ actor: 1, createdAt: -1 });

const AuditLogModel: Model<AuditLogRecord> =
  (mongoose.models.AuditLog as Model<AuditLogRecord>) ||
  mongoose.model<AuditLogRecord>('AuditLog', AuditLogSchema, 'audit_log');

export default AuditLogModel;
