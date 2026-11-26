import Image from 'next/image';
import Link from 'next/link';
import CategoryIcon from '@/components/icons/CategoryIcon';
import DiscountStamp from '@/components/product/DiscountStamp';
import ProductGrid from '@/components/product/ProductGrid';
import SectionHeader from '@/components/ui/SectionHeader';
import { ContentAd } from '@/components/ads';
import { CATEGORIES } from '@/constants/categories';
import { buildProductsHref } from '@/lib/products/filters';
import { formatPrice, primaryImage, productHref, savingsAmount } from '@/lib/products/format';
import { getCategoryStats, getNewestProducts, getStoreStats, getTopDeals } from '@/lib/products/queries';
import styles from './page.module.css';

export const revalidate = 60;

const STEPS = [
  {
    title: 'We watch the prices',
    text: 'We scan Amazon every day for products at least 20% below their list price, and re-check every listed deal daily.',
  },
  {
    title: 'We check the markdown',
    text: 'A “70% off” sticker is only useful if the original price was real. We log every price daily, so each deal shows its own history.',
  },
  {
    title: 'You clip the deal',
    text: 'Open the tag, compare the numbers, and buy on Amazon. No accounts, no fees, no coupons to print.',
  },
];

export default async function HomePage() {
  const [topDeals, newest, categories, stats] = await Promise.all([
    getTopDeals(9),
    getNewestProducts(8),
    getCategoryStats(),
    getStoreStats(),
  ]);

  const [spotlight, ...markdowns] = topDeals;
  const aisles =
    categories.length > 0
      ? categories.slice(0, 10)
      : CATEGORIES.slice(0, 10).map((c) => ({ name: c.name, icon: c.icon, count: 0, maxDiscount: 0 }));
  const today = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date());

  return (
    <>
      {/* ---------------------------------------------------------- Hero */}
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            <span>Today’s clippings</span>
            <span aria-hidden="true">·</span>
            <time>{today}</time>
          </p>
          <h1 className={styles.headline}>
            Prices, <span className="marker">slashed.</span>
            <br />
            Deals, <em className={styles.scribble}>clipped.</em>
          </h1>
          <p className={styles.lede}>
            Real Amazon price drops, checked daily and sorted by how much you actually save. Skip the
            scroll — grab the tag and go.
          </p>
          <div className={styles.heroActions}>
            <Link href="/products" className="btn btn-primary">
              Browse all deals
            </Link>
            <Link href={buildProductsHref({}, { sortBy: 'discount-desc' })} className="btn btn-ghost">
              Biggest markdowns
            </Link>
          </div>

          {stats.totalDeals > 0 && (
            <dl className={styles.receipt}>
              <div>
                <dt>Live deals</dt>
                <dd>{stats.totalDeals.toLocaleString('en-US')}</dd>
              </div>
              <div>
                <dt>Avg. discount</dt>
                <dd>−{stats.averageDiscount}%</dd>
              </div>
              <div>
                <dt>Deepest cut</dt>
                <dd className={styles.hot}>−{stats.maxDiscount}%</dd>
              </div>
            </dl>
          )}
        </div>

        {spotlight ? (
          <article className={styles.coupon}>
            <div className={styles.couponCut} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
              </svg>
            </div>
            <p className={styles.couponLabel}>Deal of the day</p>
            <div className={styles.couponMedia}>
              <Image
                src={primaryImage(spotlight)}
                alt=""
                fill
                sizes="(max-width: 900px) 80vw, 380px"
                className={styles.couponImage}
                priority
              />
              <DiscountStamp discount={spotlight.discount} size="lg" className={styles.couponStamp} />
            </div>
            <h2 className={styles.couponTitle}>
              <Link href={productHref(spotlight)}>{spotlight.title}</Link>
            </h2>
            <div className={styles.couponPrice}>
              <span>{formatPrice(spotlight.price)}</span>
              {savingsAmount(spotlight) > 0 && <s>{formatPrice(spotlight.originalPrice!)}</s>}
            </div>
            <Link href={productHref(spotlight)} className={`btn btn-ink ${styles.couponCta}`}>
              Open this tag →
            </Link>
          </article>
        ) : (
          <div className={styles.emptyCoupon}>
            <p className={styles.couponLabel}>Deal of the day</p>
            <p>Fresh deals are on their way. Check back soon — or browse the guides while you wait.</p>
            <Link href="/guides" className="btn btn-ghost">
              Read the guides
            </Link>
          </div>
        )}
      </section>

      {/* ------------------------------------------------------- Ticker */}
      {topDeals.length > 2 && (
        <div className={styles.ticker} aria-label="Top deals right now">
          <div className={styles.tickerTrack}>
            {[0, 1].map((copy) => (
              <ul key={copy} className={styles.tickerList} aria-hidden={copy === 1}>
                {topDeals.map((product) => (
                  <li key={product._id}>
                    <Link href={productHref(product)} tabIndex={copy === 1 ? -1 : undefined}>
                      <strong>−{product.discount}%</strong> {product.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      )}

      <div className={styles.page}>
        {/* ---------------------------------------------------- Aisles */}
        <section aria-labelledby="aisles-title">
          <SectionHeader id="aisles-title" kicker="Shop by aisle" title="Where are we headed?" href="/categories" linkLabel="All categories" />
          <ul className={styles.aisles}>
            {aisles.map((aisle) => (
              <li key={aisle.name}>
                <Link href={buildProductsHref({}, { category: aisle.name })} className={styles.aisle}>
                  <span className={styles.aisleIcon}>
                    <CategoryIcon iconName={aisle.icon} />
                  </span>
                  <span className={styles.aisleName}>{aisle.name}</span>
                  {aisle.count > 0 && (
                    <span className={styles.aisleMeta}>
                      {aisle.count} {aisle.count === 1 ? 'deal' : 'deals'}
                      {aisle.maxDiscount > 0 && <> · up to −{aisle.maxDiscount}%</>}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ------------------------------------------------- Markdowns */}
        {markdowns.length > 0 && (
          <section aria-labelledby="markdowns-title">
            <SectionHeader
              id="markdowns-title"
              kicker="Biggest markdowns"
              title="The deepest cuts right now"
              href={buildProductsHref({}, { sortBy: 'discount-desc' })}
              linkLabel="See all"
            />
            <ProductGrid products={markdowns} />
          </section>
        )}

        {markdowns.length > 0 && <ContentAd />}

        {/* ---------------------------------------------------- Newest */}
        <section aria-labelledby="newest-title">
          <SectionHeader id="newest-title" kicker="Fresh off the shelf" title="Just clipped" href="/products" linkLabel="All deals" />
          {newest.length > 0 ? (
            <ProductGrid products={newest} />
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>The shelves are being restocked.</p>
              <p>No deals are live at the moment. New price drops are added regularly — check back soon.</p>
            </div>
          )}
        </section>

        {/* ------------------------------------------------ How it works */}
        <section className={styles.how} aria-labelledby="how-title">
          <div className={styles.howIntro}>
            <p className={styles.kicker}>How we clip deals</p>
            <h2 id="how-title" className={styles.howTitle}>
              Three steps.
              <br />
              Zero fake discounts.
            </h2>
            <Link href="/how-it-works" className="btn btn-ghost">
              The full process
            </Link>
          </div>
          <ol className={styles.steps}>
            {STEPS.map((step, index) => (
              <li key={step.title} className={styles.step}>
                <span className={styles.stepNo}>{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------------------------------------------------- Guides */}
        <section className={styles.guide}>
          <div>
            <p className={styles.kicker}>From the guides</p>
            <h2 className={styles.guideTitle}>Spot a fake “was” price in ten seconds.</h2>
            <p>
              Our deal-hunting basics guide covers price history, list-price tricks and when to wait for
              a better drop.
            </p>
          </div>
          <div className={styles.guideActions}>
            <Link href="/guides/deal-hunting-basics" className="btn btn-primary">
              Read the guide
            </Link>
            <Link href="/guides" className="btn btn-ghost">
              All guides
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
