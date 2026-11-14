/**
 * Deal automation CLI (Amazon Creators API).
 *
 *   npm run deals:sync                 refresh stored prices, import new deals, hide stale ones (run daily)
 *   npm run deals:import               only search for and import new deals
 *   npm run deals:refresh              only refresh prices of stored products
 *
 * Options (after `--`, e.g. `npm run deals:import -- --min-discount 30`):
 *   --min-discount N    minimum % off to import (default DEALS_MIN_DISCOUNT or 20)
 *   --pages N           result pages per keyword, 10 items each (default 1, max 10)
 *   --keywords "a,b"    search these keywords instead of the built-in targets
 *   --index NAME        Amazon search index for --keywords (default All)
 *   --category NAME     store category for --keywords (default: detected per item)
 *   --dry-run           (import only) print what would be imported, write nothing
 */
import { config as loadEnv } from 'dotenv';

loadEnv({ path: '.env.local' });
loadEnv({ path: '.env' });

type Command = 'import' | 'refresh' | 'sync';

function parseArgs(argv: string[]) {
  const [command, ...rest] = argv;
  const flags = new Map<string, string | true>();
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (!arg.startsWith('--')) continue;
    const next = rest[i + 1];
    if (next && !next.startsWith('--')) {
      flags.set(arg.slice(2), next);
      i++;
    } else flags.set(arg.slice(2), true);
  }
  return { command: command as Command, flags };
}

function numberFlag(flags: Map<string, string | true>, name: string): number | undefined {
  const value = flags.get(name);
  if (value === undefined) return undefined;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw new Error(`--${name} expects a number`);
  return n;
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  if (!['import', 'refresh', 'sync'].includes(command)) {
    console.error('Usage: tsx scripts/deals.ts <import|refresh|sync> [options]');
    process.exit(2);
  }

  // Imported after dotenv so modules see the environment.
  const mongoose = (await import('mongoose')).default;
  const { createClientFromEnv, importDeals, refreshPrices } = await import('../src/lib/amazon/sync');
  const { runAndRecordSync } = await import('../src/lib/amazon/runSync');
  const { normalizeItem } = await import('../src/lib/amazon/normalize');
  const { SYNC_DEFAULTS } = await import('../src/lib/amazon/dealTargets');

  const keywordsFlag = flags.get('keywords');
  const targets =
    typeof keywordsFlag === 'string'
      ? [
          {
            category: typeof flags.get('category') === 'string' ? (flags.get('category') as string) : '',
            searchIndex: typeof flags.get('index') === 'string' ? (flags.get('index') as string) : 'All',
            keywords: keywordsFlag.split(',').map((k) => k.trim()).filter(Boolean),
          },
        ]
      : undefined;

  const opts = {
    minDiscount: numberFlag(flags, 'min-discount'),
    pagesPerKeyword: numberFlag(flags, 'pages'),
    targets,
    log: (message: string) => console.log(message),
  };

  const client = createClientFromEnv();
  console.log(`Creators API · marketplace ${client.marketplace} · tag ${client.partnerTag}`);

  if (flags.has('dry-run')) {
    if (command !== 'import') throw new Error('--dry-run is only supported for import');
    const { DEAL_TARGETS } = await import('../src/lib/amazon/dealTargets');
    const minDiscount = opts.minDiscount ?? SYNC_DEFAULTS.minDiscount;
    for (const target of targets ?? DEAL_TARGETS) {
      for (const keywords of target.keywords) {
        const { items } = await client.searchItems({ keywords, searchIndex: target.searchIndex, minSavingPercent: minDiscount });
        console.log(`\n${target.category || 'auto'} · "${keywords}" → ${items.length} results`);
        for (const item of items) {
          const product = normalizeItem(item, {
            partnerTag: client.partnerTag,
            marketplace: client.marketplace,
            minDiscount,
            category: target.category || undefined,
          });
          console.log(
            product
              ? `  ✓ ${product.asin}  ${String(product.discount).padStart(2)}% off  $${product.price}  [${product.category}]  ${product.title.slice(0, 70)}`
              : `  ✗ ${item.asin}  skipped (no buyable price, no Amazon image, or under ${minDiscount}% off)`
          );
        }
      }
    }
    return;
  }

  const started = Date.now();
  const report =
    command === 'sync'
      ? await runAndRecordSync('cli', opts)
      : command === 'import'
        ? await importDeals(client, opts)
        : await refreshPrices(client, opts);

  report.durationMs ||= Date.now() - started;
  console.log('\nResult:', JSON.stringify(report, null, 2));
  await mongoose.disconnect();
  if (report.errors.length && report.refreshed + report.imported + report.updated === 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`\n✗ ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
