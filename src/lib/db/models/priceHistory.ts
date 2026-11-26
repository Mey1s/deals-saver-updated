import mongoose, { Model, Schema } from 'mongoose';

/**
 * One observed price per product per UTC day (the daily sync, admin edits and imports
 * all write here). Gives each product page original data: price over time and the
 * lowest price we have actually seen, instead of only Amazon's own list price.
 */
export interface PriceHistoryRecord {
  asin: string;
  /** UTC day, YYYY-MM-DD. Later observations on the same day replace earlier ones. */
  day: string;
  price: number;
  originalPrice?: number;
  at: Date;
}

const PriceHistorySchema = new Schema<PriceHistoryRecord>(
  {
    asin: { type: String, required: true },
    day: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    // Keep about 13 months.
    at: { type: Date, required: true, expires: 60 * 60 * 24 * 400 },
  },
  { versionKey: false }
);

PriceHistorySchema.index({ asin: 1, day: 1 }, { unique: true });

const PriceHistoryModel =
  (mongoose.models.PriceHistory as Model<PriceHistoryRecord>) ||
  mongoose.model<PriceHistoryRecord>('PriceHistory', PriceHistorySchema, 'price_history');

export default PriceHistoryModel;
