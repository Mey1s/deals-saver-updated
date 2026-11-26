/**
 * Validation for product writes (admin create, admin edit, API key create).
 * Everything is stored as plain text: tags and control characters are stripped.
 */
import { CATEGORY_NAMES } from '@/constants/categories';

export const ASIN_PATTERN = /^[A-Z0-9]{10}$/;
const MAX_PRICE = 100_000;

export class ValidationError extends Error {}

export function parseHttpUrl(value: unknown): URL | null {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

export function plainText(input: unknown, maxLength: number): string {
  return String(input ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** Like plainText, but keeps line breaks (single and paragraph) for longer prose. */
export function multilineText(input: unknown, maxLength: number): string {
  return String(input ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}

function decodeEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;/gi, "'")
    .replace(/&#x2F;/gi, '/');
}

/** Map free-form input (possibly HTML-encoded by older clients) onto the canonical category name. */
export function normalizeCategory(input: unknown): string {
  const value = decodeEntities(plainText(input, 80));
  return CATEGORY_NAMES.find((name) => name.toLowerCase() === value.toLowerCase()) ?? value;
}

function validPrice(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value < MAX_PRICE;
}

export interface ProductFields {
  title: string;
  description: string;
  editorNote: string;
  category: string;
  affiliateLink: string;
  price: number;
  originalPrice?: number;
  discount: number;
  imageUrls: string[];
  videoUrls: string[];
}

/** Validate a full product payload. Throws ValidationError with a user-facing message. */
export function validateProductFields(data: Record<string, unknown>): ProductFields {
  const title = plainText(data.title, 300);
  const description = plainText(data.description, 5000);
  const editorNote = multilineText(data.editorNote, 3000);
  const category = normalizeCategory(data.category);
  const affiliateUrl = parseHttpUrl(data.affiliateLink);

  if (!title || !description || !category) throw new ValidationError('Title, description and category are required');
  if (!affiliateUrl) throw new ValidationError('A valid affiliate link is required');
  if (!validPrice(data.price)) throw new ValidationError('Invalid price value');
  if (data.originalPrice != null && data.originalPrice !== 0 && !validPrice(data.originalPrice)) {
    throw new ValidationError('Invalid original price value');
  }

  const imageUrls = Array.isArray(data.imageUrls) ? data.imageUrls.slice(0, 20).map(parseHttpUrl) : [];
  if (imageUrls.length === 0 || imageUrls.some((url) => !url)) {
    throw new ValidationError('At least one valid image URL is required');
  }
  const videoUrls = Array.isArray(data.videoUrls) ? data.videoUrls.filter(Boolean).slice(0, 10).map(parseHttpUrl) : [];
  if (videoUrls.some((url) => !url)) throw new ValidationError('Invalid video URL format');

  const price = data.price;
  const originalPrice = typeof data.originalPrice === 'number' && data.originalPrice > 0 ? data.originalPrice : undefined;
  const discount =
    typeof data.discount === 'number' && data.discount >= 0 && data.discount <= 100
      ? Math.round(data.discount)
      : originalPrice && originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0;

  return {
    title,
    description,
    editorNote,
    category,
    affiliateLink: affiliateUrl.href,
    price,
    originalPrice,
    discount,
    imageUrls: imageUrls.map((url) => url!.href),
    videoUrls: videoUrls.map((url) => url!.href),
  };
}

/** Normalize a list of ASINs from free text (commas, spaces, newlines, or full Amazon URLs). */
export function parseAsinList(input: unknown, max = 50): string[] {
  const values = Array.isArray(input) ? input.map(String) : String(input ?? '').split(/[\s,;]+/);
  const out = new Set<string>();
  for (const raw of values) {
    const value = raw.trim().toUpperCase();
    const fromUrl = value.match(/\/(?:DP|GP\/PRODUCT|PRODUCT)\/([A-Z0-9]{10})/)?.[1];
    const asin = fromUrl ?? value;
    if (ASIN_PATTERN.test(asin)) out.add(asin);
    if (out.size >= max) break;
  }
  return [...out];
}
