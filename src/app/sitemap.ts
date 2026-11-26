import type { MetadataRoute } from 'next';
import { buildProductsHref } from '@/lib/products/filters';
import { productSlug } from '@/lib/products/format';
import { getAllProductSlugs, getCategoryNames } from '@/lib/products/queries';
import { SITE } from '@/lib/site';

export const revalidate = 3600;

const STATIC_PAGES: { path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }[] = [
  { path: '/', changeFrequency: 'daily', priority: 1 },
  { path: '/products', changeFrequency: 'hourly', priority: 0.9 },
  { path: '/categories', changeFrequency: 'daily', priority: 0.8 },
  { path: '/guides', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/guides/deal-hunting-basics', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/guides/price-history', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/guides/when-to-buy', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/guides/amazon-savings-programs', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/how-it-works', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/faq', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.2 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.2 },
  { path: '/accessibility', changeFrequency: 'yearly', priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([getAllProductSlugs(), getCategoryNames()]);
  const now = new Date();

  return [
    ...STATIC_PAGES.map(({ path, changeFrequency, priority }) => ({
      url: `${SITE.url}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    })),
    ...categories.map((name) => ({
      url: `${SITE.url}${buildProductsHref({}, { category: name })}`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: 0.7,
    })),
    ...products.map((product) => ({
      url: `${SITE.url}/product/${productSlug(product)}`,
      lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
      changeFrequency: 'daily' as const,
      priority: 0.6,
    })),
  ];
}
