/**
 * Deal automation: imports discounted products from the Amazon Creators API
 * and keeps stored prices fresh.
 *
 * - refreshPrices(): re-reads every stored ASIN (10 per call), updates price and
 *   discount, hides items that are gone or whose deal ended.
 * - importDeals():   searches each DEAL_TARGETS keyword for discounted items and
 *   upserts them (source: 'amazon').
 * - syncDeals():     refresh, then import, then hide anything still stale.
 *
 * Amazon's Associates terms require displayed prices to be refreshed at least
 * every 24 hours, so run syncDeals() daily (Vercel Cron → /api/cron/deals, or
 * `npm run deals:sync` from a scheduler).
 */
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { CreatorsApiClient, CreatorsApiError, readCreatorsConfig, type CatalogItem } from './creatorsApi';
import { rotatedTargets, SYNC_DEFAULTS, type DealTarget } from './dealTargets';
import { normalizeItem, priceSnapshot } from './normalize';
import { recordPrices } from '@/lib/products/priceHistory';

export interface SyncOptions {
  /** Stop starting new API calls after this timestamp (ms). Lets a serverless run finish cleanly. */
  deadline?: number;
  minDiscount?: number;
  pagesPerKeyword?: number;
  targets?: DealTarget[];
  log?: (message: string) => void;
}

export interface SyncReport {
  refreshed: number;
  deactivated: number;
  imported: number;
  updated: number;
  skipped: number;
  staleHidden: number;
  apiCalls: number;
  errors: string[];
  timedOut: boolean;
  durationMs: number;
}

const newReport = (): SyncReport => ({
  refreshed: 0,
  deactivated: 0,
  imported: 0,
  updated: 0,
  skipped: 0,
  staleHidden: 0,
  apiCalls: 0,
  errors: [],
  timedOut: false,
  durationMs: 0,
});

export function createClientFromEnv(): CreatorsApiClient {
  const result = readCreatorsConfig();
  if ('missing' in result) {
    throw new CreatorsApiError(`Amazon Creators API is not configured. Missing: ${result.missing.join(', ')}`, undefined, [], true);
  }
  return new CreatorsApiClient(result.config);
}

function outOfTime(opts: SyncOptions, report: SyncReport): boolean {
  if (opts.deadline && Date.now() >= opts.deadline) {
    report.timedOut = true;
    return true;
  }
  return false;
}

/** Errors that mean every further call will fail too (bad credentials, no API access). */
function isFatal(error: unknown) {
  return error instanceof CreatorsApiError && error.fatal;
}

/** Re-read stored products from Amazon, oldest price first. */
export async function refreshPrices(client: CreatorsApiClient, opts: SyncOptions = {}, report = newReport()): Promise<SyncReport> {
  const log = opts.log ?? (() => {});
  const minDiscount = opts.minDiscount ?? SYNC_DEFAULTS.minDiscount;
  await connectDB();

  const products = await ProductModel.find({})
    .select('asin source isActive')
    .sort({ priceUpdatedAt: 1, _id: 1 })
    .lean();
  log(`Refreshing ${products.length} stored products…`);

  for (let i = 0; i < products.length; i += 10) {
    if (outOfTime(opts, report)) break;
    const batch = products.slice(i, i + 10);
    let items: CatalogItem[];
    try {
      report.apiCalls++;
      ({ items } = await client.getItems(batch.map((p) => p.asin)));
    } catch (error) {
      report.errors.push(`getItems ${batch[0].asin}…: ${error instanceof Error ? error.message : error}`);
      if (isFatal(error)) throw error;
      continue;
    }

    const byAsin = new Map(items.map((item) => [item.asin, item]));
    const now = new Date();
    const observed: { asin: string; price: number; originalPrice?: number }[] = [];
    const ops = batch.map((product) => {
      const item = byAsin.get(product.asin);
      const snapshot = item ? priceSnapshot(item) : null;
      if (!snapshot) {
        // Gone, not accessible, or no buyable offer: hide it until it comes back.
        if (product.isActive !== false) report.deactivated++;
        return { updateOne: { filter: { _id: product._id }, update: { $set: { isActive: false } } } };
      }
      // Auto-imported deals disappear when the discount ends; hand-picked products stay listed.
      const keep = product.source !== 'amazon' || snapshot.discount >= minDiscount;
      if (!keep && product.isActive !== false) report.deactivated++;
      report.refreshed++;
      observed.push({ asin: product.asin, price: snapshot.price, originalPrice: snapshot.originalPrice });
      const { originalPrice, ...prices } = snapshot;
      const set = { ...prices, ...(originalPrice ? { originalPrice } : {}), priceUpdatedAt: now, isActive: keep };
      return {
        updateOne: {
          filter: { _id: product._id },
          update: snapshot.originalPrice ? { $set: set } : { $set: set, $unset: { originalPrice: 1 as const } },
        },
      };
    });
    await ProductModel.bulkWrite(ops, { ordered: false });
    await recordPrices(observed, now);
    log(`  refreshed ${Math.min(i + 10, products.length)}/${products.length}`);
  }
  return report;
}

/** Search Amazon for discounted items in each target and upsert them. */
export async function importDeals(client: CreatorsApiClient, opts: SyncOptions = {}, report = newReport()): Promise<SyncReport> {
  const log = opts.log ?? (() => {});
  const minDiscount = opts.minDiscount ?? SYNC_DEFAULTS.minDiscount;
  const pages = Math.min(10, Math.max(1, opts.pagesPerKeyword ?? SYNC_DEFAULTS.pagesPerKeyword));
  const targets = opts.targets ?? rotatedTargets();
  await connectDB();

  const seen = new Set<string>();
  outer: for (const target of targets) {
    for (const keywords of target.keywords) {
      for (let page = 1; page <= pages; page++) {
        if (outOfTime(opts, report)) break outer;
        let items: CatalogItem[];
        try {
          report.apiCalls++;
          ({ items } = await client.searchItems({
            keywords,
            searchIndex: target.searchIndex,
            minSavingPercent: minDiscount,
            itemPage: page,
          }));
        } catch (error) {
          report.errors.push(`search "${keywords}": ${error instanceof Error ? error.message : error}`);
          if (isFatal(error)) throw error;
          continue;
        }

        const products = items
          .map((item) =>
            normalizeItem(item, {
              partnerTag: client.partnerTag,
              marketplace: client.marketplace,
              minDiscount,
              category: target.category,
            })
          )
          .filter((p): p is NonNullable<typeof p> => {
            if (!p || seen.has(p.asin)) {
              report.skipped++;
              return false;
            }
            seen.add(p.asin);
            return true;
          });
        await upsert(products, report);
        log(`  ${target.category || 'auto'} · "${keywords}" p${page}: ${products.length}/${items.length} usable`);
        if (items.length < 10) break; // no further pages
      }
    }
  }
  return report;
}

async function upsert(products: NonNullable<ReturnType<typeof normalizeItem>>[], report: SyncReport) {
  if (products.length === 0) return;
  const existing = await ProductModel.find({ asin: { $in: products.map((p) => p.asin) } })
    .select('asin source')
    .lean();
  const sourceByAsin = new Map(existing.map((doc) => [doc.asin, doc.source ?? 'manual']));
  const now = new Date();

  const ops = products.map((product) => {
    const source = sourceByAsin.get(product.asin);
    if (source === undefined) report.imported++;
    else report.updated++;

    const priceFields = {
      price: product.price,
      discount: product.discount,
      priceUpdatedAt: now,
      isActive: true,
    };
    const { originalPrice, ...catalogFields } = product;
    // Never overwrite the title/description/category an admin wrote by hand.
    const set = source === 'manual' ? priceFields : { ...catalogFields, ...priceFields };
    return {
      updateOne: {
        filter: { asin: product.asin },
        update: {
          $set: { ...set, ...(originalPrice ? { originalPrice } : {}) },
          ...(originalPrice ? {} : { $unset: { originalPrice: 1 as const } }),
          $setOnInsert: { uniqueId: product.asin, source: 'amazon' as const, videoUrls: [] as string[] },
        },
        upsert: true,
      },
    };
  });
  await ProductModel.bulkWrite(ops, { ordered: false });
  await recordPrices(products, now);
}

/** Hide auto-imported products whose price could not be confirmed within the freshness window. */
async function hideStale(report: SyncReport) {
  const cutoff = new Date(Date.now() - SYNC_DEFAULTS.staleAfterHours * 3_600_000);
  const result = await ProductModel.updateMany(
    { source: 'amazon', isActive: { $ne: false }, $or: [{ priceUpdatedAt: { $lt: cutoff } }, { priceUpdatedAt: { $exists: false } }] },
    { $set: { isActive: false } }
  );
  report.staleHidden = result.modifiedCount;
}

/** Full daily run: refresh existing prices, import new deals, hide anything stale. */
export async function syncDeals(opts: SyncOptions = {}, client = createClientFromEnv()): Promise<SyncReport> {
  const started = Date.now();
  const report = newReport();
  try {
    await refreshPrices(client, opts, report);
    if (!report.timedOut) await importDeals(client, opts, report);
  } catch (error) {
    if (!report.errors.length || !isFatal(error)) report.errors.push(error instanceof Error ? error.message : String(error));
  }
  await hideStale(report);
  report.durationMs = Date.now() - started;
  return report;
}
