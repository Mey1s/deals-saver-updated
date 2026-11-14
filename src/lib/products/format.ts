import type { IProduct } from '@/lib/db/models/product';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatPrice(value: number): string {
  return usd.format(value);
}

/** URL slug for a product page: `readable-title-ASIN`. The ASIN is always the last segment. */
export function productSlug(product: Pick<IProduct, 'title' | 'asin'>): string {
  const readable = product.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
  return readable ? `${readable}-${product.asin}` : product.asin;
}

export function productHref(product: Pick<IProduct, 'title' | 'asin'>): string {
  return `/product/${productSlug(product)}`;
}

export function asinFromSlug(slug: string): string | null {
  const candidate = slug.split('-').pop()?.toUpperCase() ?? '';
  return /^[A-Z0-9]{10}$/.test(candidate) ? candidate : null;
}

/** Amount saved versus the original price, or 0 when there is no real markdown. */
export function savingsAmount(product: Pick<IProduct, 'price' | 'originalPrice'>): number {
  const { price, originalPrice } = product;
  return originalPrice && originalPrice > price ? originalPrice - price : 0;
}

export const PLACEHOLDER_IMAGE = '/placeholder-product.svg';

export function primaryImage(product: Pick<IProduct, 'imageUrls'>): string {
  return product.imageUrls?.find(Boolean) ?? PLACEHOLDER_IMAGE;
}
