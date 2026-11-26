import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import AffiliateButton from '@/components/product/AffiliateButton';
import Gallery from '@/components/product/Gallery';
import PriceHistory from '@/components/product/PriceHistory';
import ProductGrid from '@/components/product/ProductGrid';
import SectionHeader from '@/components/ui/SectionHeader';
import { ProductAd } from '@/components/ads';
import { formatAffiliateLink } from '@/lib/utils';
import { buildProductsHref } from '@/lib/products/filters';
import { asinFromSlug, formatPrice, productSlug, savingsAmount } from '@/lib/products/format';
import { getProductByAsin, getRelatedProducts } from '@/lib/products/queries';
import { getPriceSummary } from '@/lib/products/priceHistory';
import { SITE } from '@/lib/site';
import styles from './product.module.css';

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

/** Video hosts we are willing to embed in an iframe (matches the CSP frame-src). */
const priceTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
const EMBEDDABLE_VIDEO_HOSTS = ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com', 'www.amazon.com'];

const loadProduct = cache(async (slug: string) => {
  const asin = asinFromSlug(slug);
  return asin ? getProductByAsin(asin) : null;
});

function embeddableVideos(urls: string[] = []): string[] {
  return urls.filter((url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' && EMBEDDABLE_VIDEO_HOSTS.includes(parsed.hostname);
    } catch {
      return false;
    }
  });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await loadProduct((await params).slug);
  if (!product) return { title: 'Deal not found' };

  const description =
    (product.editorNote || product.description)?.replace(/\s+/g, ' ').slice(0, 160) ?? `${product.title} — ${product.discount}% off on Amazon.`;
  return {
    title: product.discount > 0 ? `${product.title} — ${product.discount}% off` : product.title,
    description,
    alternates: { canonical: `/product/${productSlug(product)}` },
    openGraph: { title: product.title, description, images: product.imageUrls.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) notFound();

  // Old or mistyped slugs still resolve by ASIN; send them to the canonical URL.
  const canonicalSlug = productSlug(product);
  if (slug !== canonicalSlug) permanentRedirect(`/product/${canonicalSlug}`);

  const [related, priceSummary] = await Promise.all([getRelatedProducts(product), getPriceSummary(product.asin, product.price)]);
  const notes = (product.editorNote ?? '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const affiliateLink = formatAffiliateLink(product.affiliateLink, product.asin);
  const saved = savingsAmount(product);
  const descriptionLines = (product.description ?? '').split('\n').map((line) => line.trim()).filter(Boolean);
  const videos = embeddableVideos(product.videoUrls);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: product.imageUrls,
    description: product.description,
    sku: product.asin,
    category: product.category,
    offers: {
      '@type': 'Offer',
      price: product.price.toFixed(2),
      priceCurrency: 'USD',
      url: `${SITE.url}/product/${canonicalSlug}`,
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <div className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <nav aria-label="Breadcrumb" className={styles.crumbs}>
        <ol>
          <li>
            <Link href="/products">Deals</Link>
          </li>
          <li>
            <Link href={buildProductsHref({}, { category: product.category })}>{product.category}</Link>
          </li>
          <li aria-current="page">{product.title}</li>
        </ol>
      </nav>

      <div className={styles.layout}>
        <Gallery images={product.imageUrls} title={product.title} discount={product.discount} />

        <div className={styles.details}>
          <p className={styles.category}>{product.category}</p>
          <h1 className={styles.title}>{product.title}</h1>

          {/* Price breakdown as a till receipt */}
          <section className={styles.receipt} aria-label="Price breakdown">
            <p className={styles.receiptHead}>
              <span>Deals Saver</span>
              <span>ASIN {product.asin}</span>
            </p>
            <dl className={styles.lines}>
              {saved > 0 && (
                <div>
                  <dt>List price</dt>
                  <dd>
                    <s>{formatPrice(product.originalPrice!)}</s>
                  </dd>
                </div>
              )}
              {saved > 0 && (
                <div className={styles.saveLine}>
                  <dt>Discount ({product.discount}%)</dt>
                  <dd>−{formatPrice(saved)}</dd>
                </div>
              )}
              <div className={styles.total}>
                <dt>Deal price</dt>
                <dd>{formatPrice(product.price)}</dd>
              </div>
            </dl>
            {saved > 0 && <p className={styles.youSave}>You save {formatPrice(saved)} ✂</p>}

            <AffiliateButton href={affiliateLink} asin={product.asin} source="product_page" className={`btn btn-primary ${styles.buy}`}>
              Get this deal on Amazon
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 11 11 5M6 5h5v5" />
              </svg>
            </AffiliateButton>
            <p className={styles.fineprint}>
              {product.priceUpdatedAt ? (
                <>
                  Price as of{' '}
                  <time dateTime={product.priceUpdatedAt}>{priceTime.format(new Date(product.priceUpdatedAt))} UTC</time>.{' '}
                </>
              ) : (
                'Price checked when listed. '
              )}
              Product prices and availability are accurate as of the date/time indicated and are subject to change. Any price
              and availability information displayed on Amazon at the time of purchase will apply to the purchase of this
              product.
            </p>
          </section>

          {notes.length > 0 && (
            <section className={styles.take} aria-labelledby="our-take-title">
              <h2 id="our-take-title">Our take</h2>
              {notes.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </section>
          )}

          {product.description && (
            <section className={styles.description}>
              <h2>From the Amazon listing</h2>
              {descriptionLines.length > 1 ? (
                <ul>
                  {descriptionLines.map((line, index) => (
                    <li key={index}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p>{product.description}</p>
              )}
            </section>
          )}
        </div>
      </div>

      {priceSummary && (
        <div className={styles.history}>
          <PriceHistory summary={priceSummary} currentPrice={product.price} />
        </div>
      )}

      {videos.length > 0 && (
        <section className={styles.videos} aria-labelledby="videos-title">
          <SectionHeader id="videos-title" kicker="See it in action" title="Product videos" />
          <div className={styles.videoGrid}>
            {videos.map((url, index) => (
              <iframe
                key={url}
                src={url}
                title={`${product.title} — video ${index + 1}`}
                className={styles.video}
                loading="lazy"
                allowFullScreen
                sandbox="allow-scripts allow-same-origin allow-presentation"
              />
            ))}
          </div>
        </section>
      )}

      <ProductAd />

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <SectionHeader
            id="related-title"
            kicker={`More in ${product.category}`}
            title="You might also clip"
            href={buildProductsHref({}, { category: product.category })}
            linkLabel="See the aisle"
          />
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}

