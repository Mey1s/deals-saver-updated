'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import type { IProduct } from '@/lib/db/models/product';
import { formatPrice, primaryImage, productHref, savingsAmount } from '@/lib/products/format';
import { trackAffiliateClick, trackProductClick } from '@/lib/analytics';
import { formatAffiliateLink } from '@/lib/utils';
import DiscountStamp from './DiscountStamp';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: IProduct;
  /** Load the image eagerly (use for above-the-fold cards). */
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const { t } = useTranslation('common');
  const href = productHref(product);
  const saved = savingsAmount(product);
  const affiliateLink = formatAffiliateLink(product.affiliateLink, product.asin);

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Image
          src={primaryImage(product)}
          alt=""
          fill
          sizes="(max-width: 560px) 50vw, (max-width: 900px) 33vw, 280px"
          className={styles.image}
          priority={priority}
        />
        <DiscountStamp discount={product.discount} className={styles.stamp} />
      </div>

      <div className={styles.tear} aria-hidden="true" />

      <div className={styles.body}>
        <span className={styles.hole} aria-hidden="true" />
        <p className={styles.category}>{product.category}</p>
        <h3 className={styles.title}>
          <Link
            href={href}
            className={styles.link}
            onClick={() => trackProductClick(product.asin, product.title, product.price)}
          >
            {product.title}
          </Link>
        </h3>

        <div className={styles.priceRow}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          {saved > 0 && (
            <s className={styles.was}>
              <span className="sr-only">{t('common.originalPrice')}: </span>
              {formatPrice(product.originalPrice!)}
            </s>
          )}
        </div>

        <div className={styles.footer}>
          {saved > 0 ? (
            <span className={styles.saved}>{t('common.store.youSave', { amount: formatPrice(saved) })}</span>
          ) : (
            <span />
          )}
          <a
            href={affiliateLink}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className={styles.cta}
            onClick={() => trackAffiliateClick(affiliateLink, { asin: product.asin, from: 'card' })}
            aria-label={`${t('common.store.getDeal')}: ${product.title} (opens Amazon)`}
          >
            {t('common.store.getDeal')}
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 11 11 5M6 5h5v5" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}
