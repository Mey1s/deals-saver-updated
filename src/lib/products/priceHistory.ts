import connectDB from '@/lib/db/connect';
import PriceHistoryModel from '@/lib/db/models/priceHistory';

export interface PricePoint {
  day: string;
  price: number;
}

export interface PriceSummary {
  points: PricePoint[];
  lowest: number;
  highest: number;
  since: string;
  /** Current price is at (or within a cent of) the lowest price we have tracked. */
  atLowest: boolean;
}

const utcDay = (date: Date) => date.toISOString().slice(0, 10);

/** Record today's price for each product. Never throws: history must not break a sync or a save. */
export async function recordPrices(entries: { asin: string; price: number; originalPrice?: number }[], at = new Date()) {
  const valid = entries.filter((e) => e.asin && Number.isFinite(e.price) && e.price > 0);
  if (valid.length === 0) return;
  const day = utcDay(at);
  try {
    await connectDB();
    await PriceHistoryModel.bulkWrite(
      valid.map((e) => ({
        updateOne: {
          filter: { asin: e.asin, day },
          update: {
            $set: { price: e.price, at, ...(e.originalPrice ? { originalPrice: e.originalPrice } : {}) },
            ...(e.originalPrice ? {} : { $unset: { originalPrice: 1 as const } }),
          },
          upsert: true,
        },
      })),
      { ordered: false }
    );
  } catch (error) {
    console.error('[price-history] could not record:', error instanceof Error ? error.message : error);
  }
}

/** Price history for one product over the last `days` days, or null when nothing is recorded yet. */
export async function getPriceSummary(asin: string, currentPrice: number, days = 180): Promise<PriceSummary | null> {
  try {
    await connectDB();
    const from = utcDay(new Date(Date.now() - days * 86_400_000));
    const rows = await PriceHistoryModel.find({ asin, day: { $gte: from } })
      .select('day price -_id')
      .sort({ day: 1 })
      .lean();
    if (rows.length === 0) return null;
    const points = rows.map((r) => ({ day: r.day, price: r.price }));
    const prices = points.map((p) => p.price);
    const lowest = Math.min(...prices, currentPrice);
    return {
      points,
      lowest,
      highest: Math.max(...prices, currentPrice),
      since: points[0].day,
      atLowest: currentPrice <= lowest + 0.01,
    };
  } catch {
    return null;
  }
}
