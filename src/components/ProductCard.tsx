'use client';

import { memo } from 'react';
import { useTranslation } from 'next-i18next';
import Image from 'next/image';
import Link from 'next/link';
import { IProduct } from '@/lib/db/models/product';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: IProduct;
}

const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const { t } = useTranslation('common');
  
  // Create a slug for the product URL
  const slug = `${product.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${product.asin}`;
  
  return (
    <div className={styles.card}>
      <Link href={`/product/${slug}`}>
        <div className={styles.imageContainer}>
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
          <h3 className={styles.title}>
            {product.title}
          </h3>
        </Link>
        
        <div className={styles.priceContainer}>
          <div>
            <p className={styles.price}>
              ${product.price.toFixed(2)}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className={styles.originalPrice}>
                ${product.originalPrice.toFixed(2)}
              </p>
            )}
          </div>
          
          <a
            href={product.affiliateLink}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.buyButton}
          >
            {t('common.buyNow')}
          </a>
        </div>
      </div>
    </div>
  );
});

export default ProductCard; 