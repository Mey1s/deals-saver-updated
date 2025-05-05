'use client';

import { memo } from 'react';
import { useTranslation } from 'next-i18next';
import Image from 'next/image';
import Link from 'next/link';
import { IProduct } from '@/lib/db/models/product';
import { useTheme } from './ThemeProvider';
import { formatAffiliateLink } from '@/lib/utils';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: IProduct;
}

// A styled anchor component for the Buy button
const ProductBuyButton = ({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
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
      }}
    >
      {children}
    </a>
  );
};

const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const { t } = useTranslation('common');
  const { theme } = useTheme();
  
  // Create a slug for the product URL
  const slug = `${product.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${product.asin}`;
  
  // Format the affiliate link to ensure it's valid
  // Use the first affiliate link from the array
  const formattedAffiliateLink = formatAffiliateLink(
    Array.isArray(product.affiliateLinks) ? 
      product.affiliateLinks[0] : 
      // Fallback for backward compatibility with older product data
      (product as any).affiliateLink || ''
  );

  return (
    <div className={`${styles.card} ${theme === 'dark' ? styles.dark : ''}`}>
      <Link href={`/product/${slug}`}>
        <div className={`${styles.imageContainer} ${theme === 'dark' ? styles.dark : ''}`}>
          <Image
            src={product.images[0] || '/placeholder-product.jpg'}
            alt={product.title}
            width={300}
            height={300}
            className={styles.productImage}
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </div>
        
        {product.discount > 0 && (
          <div className={styles.discountBadge}>
            -{product.discount}%
          </div>
        )}
      </Link>
      
      <div className={styles.contentContainer}>
        <Link href={`/product/${slug}`}>
          <h3 className={`${styles.title} ${theme === 'dark' ? styles.dark : ''}`}>
            {product.title}
          </h3>
        </Link>
        
        <div className={styles.priceContainer}>
          <div>
            <p className={`${styles.price} ${theme === 'dark' ? styles.dark : ''}`}>
              ${product.price.toFixed(2)}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className={`${styles.originalPrice} ${theme === 'dark' ? styles.dark : ''}`}>
                ${product.originalPrice.toFixed(2)}
              </p>
            )}
          </div>
          
          <ProductBuyButton
            href={formattedAffiliateLink}
            className={`${styles.buyButton} ${theme === 'dark' ? styles.dark : ''}`}
          >
            {t('common.buyNow')}
          </ProductBuyButton>
        </div>
      </div>
    </div>
  );
});

export default ProductCard; 