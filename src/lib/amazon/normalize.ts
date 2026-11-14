import { CATEGORY_NAMES } from '@/constants/categories';
import { detectCategory } from '@/lib/utils/categoryDetection';
import type { CatalogItem, Listing } from './creatorsApi';

/** Product fields the sync writes; matches lib/db/models/product.ts. */
export interface NormalizedProduct {
  asin: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount: number;
  category: string;
  imageUrls: string[];
  affiliateLink: string;
}

/** Price facts only, for refreshing existing products. */
export interface PriceSnapshot {
  price: number;
  originalPrice?: number;
  discount: number;
}

const AMAZON_IMAGE_HOST = /(^|\.)media-amazon\.com$|(^|\.)ssl-images-amazon\.com$|(^|\.)images-amazon\.com$/;

/** The buy-box listing is the price shoppers actually see; fall back to the first new, in-stock listing. */
function pickListing(item: CatalogItem): Listing | undefined {
  const listings = item.offersV2?.listings ?? [];
  return (
    listings.find((l) => l.isBuyBoxWinner && l.price?.money?.amount) ??
    listings.find((l) => l.price?.money?.amount && (!l.condition?.value || l.condition.value === 'New'))
  );
}

export function priceSnapshot(item: CatalogItem): PriceSnapshot | null {
  const listing = pickListing(item);
  const price = listing?.price?.money?.amount;
  if (typeof price !== 'number' || !(price > 0)) return null;
  if (listing?.availability?.type && /OUT_OF_STOCK|UNAVAILABLE/i.test(listing.availability.type)) return null;

  const basis = listing?.price?.savingBasis?.money?.amount;
  const originalPrice = typeof basis === 'number' && basis > price ? round2(basis) : undefined;
  const reported = listing?.price?.savings?.percentage;
  const discount =
    typeof reported === 'number' && reported > 0 && reported < 100
      ? Math.round(reported)
      : originalPrice
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0;

  return { price: round2(price), originalPrice, discount };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function cleanText(value: string | undefined, max: number): string {
  return (value ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function imageUrls(item: CatalogItem): string[] {
  const urls = [item.images?.primary?.hiRes?.url, item.images?.primary?.large?.url, ...(item.images?.variants ?? []).map((v) => v.large?.url)];
  const safe = urls.filter((url): url is string => {
    if (!url) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' && AMAZON_IMAGE_HOST.test(parsed.hostname);
    } catch {
      return false;
    }
  });
  return [...new Set(safe)].slice(0, 8);
}

/** Ensure the link carries our Associates tag (detailPageURL normally already has it). */
export function affiliateUrl(item: CatalogItem, partnerTag: string, marketplace: string): string {
  try {
    const url = new URL(item.detailPageURL || `https://${marketplace}/dp/${item.asin}`);
    if (!/(^|\.)amazon\./.test(url.hostname)) throw new Error('not amazon');
    if (url.searchParams.get('tag') !== partnerTag) url.searchParams.set('tag', partnerTag);
    return url.href;
  } catch {
    return `https://${marketplace}/dp/${item.asin}?tag=${encodeURIComponent(partnerTag)}`;
  }
}

/** Map Amazon browse nodes onto a store category, falling back to keyword detection. */
function categoryFor(item: CatalogItem, title: string, fallback?: string): string {
  if (fallback && CATEGORY_NAMES.includes(fallback)) return fallback;
  const names: string[] = [];
  for (let node = item.browseNodeInfo?.browseNodes?.[0] ?? null; node; node = node.ancestor ?? null) {
    names.push(node.contextFreeName || node.displayName || '');
  }
  const direct = names.map((n) => CATEGORY_NAMES.find((c) => c.toLowerCase() === n.toLowerCase())).find(Boolean);
  return direct ?? detectCategory(title, names.join(' '));
}

/**
 * Convert a Creators API item into a store product.
 * Returns null when the item is unusable (no price, no image, not discounted enough).
 */
export function normalizeItem(
  item: CatalogItem,
  opts: { partnerTag: string; marketplace: string; minDiscount: number; category?: string }
): NormalizedProduct | null {
  const title = cleanText(item.itemInfo?.title?.displayValue, 300);
  const snapshot = priceSnapshot(item);
  const images = imageUrls(item);
  if (!item.asin || !/^[A-Z0-9]{10}$/.test(item.asin) || !title || !snapshot || images.length === 0) return null;
  if (snapshot.discount < opts.minDiscount) return null;

  const features = (item.itemInfo?.features?.displayValues ?? []).map((f) => cleanText(f, 600)).filter(Boolean);
  const brand = cleanText(item.itemInfo?.byLineInfo?.brand?.displayValue, 80);

  return {
    asin: item.asin,
    title,
    description: (features.length ? features.join('\n') : brand ? `${title} by ${brand}.` : title).slice(0, 5000),
    ...snapshot,
    category: categoryFor(item, title, opts.category),
    imageUrls: images,
    affiliateLink: affiliateUrl(item, opts.partnerTag, opts.marketplace),
  };
}
