'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import Image from 'next/image';
import { ExternalLink, Star, Tag, Clock } from 'lucide-react';
import { shouldShowAds } from '@/lib/utils/adsConfig';
import styles from './AffiliateAd.module.css';

interface AffiliateAdProps {
  title: string;
  description: string;
  imageUrl: string;
  affiliateUrl: string;
  originalPrice?: number;
  currentPrice?: number;
  discount?: number;
  rating?: number;
  reviewCount?: number;
  category?: string;
  expiresAt?: string;
  sponsored?: boolean;
  className?: string;
}

export function AffiliateAd({
  title,
  description,
  imageUrl,
  affiliateUrl,
  originalPrice,
  currentPrice,
  discount,
  rating,
  reviewCount,
  category,
  expiresAt,
  sponsored = false,
  className = ''
}: AffiliateAdProps) {
  const { t } = useTranslation('common');
  const [imageError, setImageError] = useState(false);

  // Don't show affiliate ads if SHOW_ADS environment variable is set to false
  if (!shouldShowAds()) {
    return null;
  }

  const handleImageError = () => {
    setImageError(true);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatDiscount = (discount: number) => {
    return `${Math.round(discount)}% OFF`;
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className={styles.star} fill="currentColor" size={16} />);
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" className={styles.starHalf} size={16} />);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className={styles.starEmpty} size={16} />);
    }

    return stars;
  };

  return (
    <div className={`${styles.affiliateAd} ${className}`}>
      {sponsored && (
        <div className={styles.sponsoredBadge}>
          <Tag size={12} />
          <span>{t('ads.sponsored')}</span>
        </div>
      )}
      
      <div className={styles.adContent}>
        <div className={styles.imageContainer}>
          {!imageError ? (
            <Image
              src={imageUrl}
              alt={title}
              width={200}
              height={150}
              className={styles.productImage}
              onError={handleImageError}
            />
          ) : (
            <div className={styles.imagePlaceholder}>
              <span>{t('ads.imageError')}</span>
            </div>
          )}
          
          {discount && (
            <div className={styles.discountBadge}>
              {formatDiscount(discount)}
            </div>
          )}
        </div>

        <div className={styles.productInfo}>
          {category && (
            <div className={styles.category}>
              {category}
            </div>
          )}
          
          <h3 className={styles.title}>{title}</h3>
          
          <p className={styles.description}>{description}</p>
          
          {rating && (
            <div className={styles.rating}>
              <div className={styles.stars}>
                {renderStars(rating)}
              </div>
              {reviewCount && (
                <span className={styles.reviewCount}>
                  ({reviewCount} {t('ads.reviews')})
                </span>
              )}
            </div>
          )}
          
          <div className={styles.pricing}>
            {currentPrice && (
              <span className={styles.currentPrice}>
                {formatPrice(currentPrice)}
              </span>
            )}
            
            {originalPrice && originalPrice > (currentPrice || 0) && (
              <span className={styles.originalPrice}>
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>
          
          {expiresAt && (
            <div className={styles.expiry}>
              <Clock size={14} />
              <span>{t('ads.expiresAt')}: {new Date(expiresAt).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <Link
          href={affiliateUrl}
          className={styles.affiliateLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t('ads.viewDeal')} - ${title}`}
        >
          <span>{t('ads.viewDeal')}</span>
          <ExternalLink size={16} />
        </Link>
      </div>
    </div>
  );
}
