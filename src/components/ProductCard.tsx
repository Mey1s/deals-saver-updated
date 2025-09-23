'use client';

import { memo, useRef } from 'react';
import { useTranslation } from 'next-i18next';
import Image from 'next/image';
import Link from 'next/link';
import { IProduct } from '@/lib/db/models/product';
import { useTheme } from './ThemeProvider';
import styles from './ProductCard.module.css';
import { trackProductClick, trackAffiliateClick } from '@/lib/analytics';

interface ProductCardProps {
  product: IProduct;
}

// A styled anchor component for the Buy button
const ProductBuyButton = ({
  href,
  className,
  children,
  productTitle,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  productTitle: string;
}) => {
  return (
    <a
      href={href}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        // Prevent the event from bubbling
        e.stopPropagation();
        try { trackAffiliateClick(href, { product_title: productTitle }); } catch {}
      }}
      aria-label={`Buy ${productTitle}`}
    >
      {children}
    </a>
  );
};

const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const { t } = useTranslation('common');
  const { theme } = useTheme();
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Create a slug for the product URL
  const slug = `${product.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${product.asin}`;
  
  return (
    <article 
      className={`${styles.card} ${theme === 'dark' ? styles.dark : ''}`}
      tabIndex={0}
      aria-label={`${product.title}: $${product.price.toFixed(2)}`}>

      <Link href={`/product/${slug}`} aria-label={`View details of ${product.title}`} onClick={() => trackProductClick(product.asin, product.title, product.price)}>
        <div className={`${styles.imageContainer} ${theme === 'dark' ? styles.dark : ''}`}>
          <Image
            src={product.imageUrls[0] || '/placeholder-product.jpg'}
            alt={`Product image: ${product.title}`}
            width={300}
            height={300}
            className={styles.productImage}
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </div>
        
        {product.discount > 0 && (
          <div 
            className={styles.discountBadge}
            aria-label={`${product.discount}% discount`}
            role="text"
          >
            -{product.discount}%
          </div>
        )}
      </Link>
      
      <div className={styles.contentContainer}>
        <Link href={`/product/${slug}`} aria-hidden="true" tabIndex={-1} onClick={() => trackProductClick(product.asin, product.title, product.price)}>
          <h3 className={`${styles.title} ${theme === 'dark' ? styles.dark : ''}`}>
            {product.title}
          </h3>
        </Link>
        
        <div className={styles.priceContainer}>
          <div>
            <p 
              className={`${styles.price} ${theme === 'dark' ? styles.dark : ''}`}
              aria-label={`Current price: $${product.price.toFixed(2)}`}
            >
              ${product.price.toFixed(2)}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p 
                className={`${styles.originalPrice} ${theme === 'dark' ? styles.dark : ''}`} 
                aria-label={`Original price: $${product.originalPrice.toFixed(2)}`}
              >
                <span className="sr-only">Original price: </span>
                ${product.originalPrice.toFixed(2)}
              </p>
            )}
          </div>
          
          <ProductBuyButton
            href={product.affiliateLink}
            className={`${styles.buyButton} ${theme === 'dark' ? styles.dark : ''}`}
            productTitle={product.title}
          >
            {t('common.buyNow')}
          </ProductBuyButton>
        </div>
      </div>
    </article>
  );
});

export default ProductCard; 