/** One-off Amazon actions from the dashboard: import chosen ASINs, refresh one product. */
import { recordPrices } from '@/lib/products/priceHistory';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { createClientFromEnv } from '@/lib/amazon/sync';
import { normalizeItem, priceSnapshot } from '@/lib/amazon/normalize';

export interface ImportResult {
  imported: string[];
  updated: string[];
  failed: { asin: string; reason: string }[];
}

/**
 * Fetch the given ASINs from the Creators API and add them to the store.
 * `pin` stores them as hand-picked ('manual'), so they stay listed when the
 * discount ends; otherwise they behave like auto-imported deals.
 */
export async function importAsins(asins: string[], opts: { pin: boolean; category?: string }): Promise<ImportResult> {
  const client = createClientFromEnv();
  await connectDB();
  const result: ImportResult = { imported: [], updated: [], failed: [] };

  for (let i = 0; i < asins.length; i += 10) {
    const batch = asins.slice(i, i + 10);
    const { items } = await client.getItems(batch);
    const byAsin = new Map(items.map((item) => [item.asin, item]));
    const existing = new Map(
      (await ProductModel.find({ asin: { $in: batch } }).select('asin source').lean()).map((doc) => [doc.asin, doc.source ?? 'manual'])
    );
    const now = new Date();

    for (const asin of batch) {
      const item = byAsin.get(asin);
      if (!item) {
        result.failed.push({ asin, reason: 'Not found or not available in this marketplace' });
        continue;
      }
      const product = normalizeItem(item, {
        partnerTag: client.partnerTag,
        marketplace: client.marketplace,
        minDiscount: 0,
        category: opts.category,
      });
      if (!product) {
        result.failed.push({ asin, reason: 'No buyable offer or no product image' });
        continue;
      }
      const { originalPrice, ...fields } = product;
      const source = existing.get(asin);
      // Never overwrite text an admin wrote by hand; just refresh its price.
      const set =
        source === 'manual'
          ? { price: fields.price, discount: fields.discount }
          : { ...fields, source: opts.pin ? ('manual' as const) : ('amazon' as const) };
      await ProductModel.updateOne(
        { asin },
        {
          $set: { ...set, ...(originalPrice ? { originalPrice } : {}), priceUpdatedAt: now, isActive: true },
          ...(originalPrice ? {} : { $unset: { originalPrice: 1 } }),
          $setOnInsert: { uniqueId: asin, videoUrls: [] },
        },
        { upsert: true }
      );
      await recordPrices([{ asin, price: fields.price, originalPrice }], now);
      (source === undefined ? result.imported : result.updated).push(asin);
    }
  }
  return result;
}

/** Re-read one product's price from Amazon. Returns the new price facts, or null if unavailable (product gets hidden). */
export async function refreshOne(asin: string) {
  const client = createClientFromEnv();
  const { items } = await client.getItems([asin]);
  const snapshot = items[0] ? priceSnapshot(items[0]) : null;
  await connectDB();
  if (!snapshot) {
    await ProductModel.updateOne({ asin }, { $set: { isActive: false } });
    return null;
  }
  const { originalPrice, ...prices } = snapshot;
  await ProductModel.updateOne(
    { asin },
    {
      $set: { ...prices, ...(originalPrice ? { originalPrice } : {}), priceUpdatedAt: new Date() },
      ...(originalPrice ? {} : { $unset: { originalPrice: 1 } }),
    }
  );
  await recordPrices([{ asin, price: snapshot.price, originalPrice }]);
  return snapshot;
}
