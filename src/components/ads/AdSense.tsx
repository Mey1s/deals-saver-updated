'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './AdSense.module.css';

interface AdSenseProps {
  adSlot: string;
  adFormat?: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
  className?: string;
  style?: React.CSSProperties;
  responsive?: boolean;
  testMode?: boolean;
}

export function AdSense({ 
  adSlot, 
  adFormat = 'auto', 
  className = '', 
  style = {},
  responsive = true,
  testMode = false 
}: AdSenseProps) {
  const { t } = useTranslation('common');
  const adRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if AdSense is available
    if (typeof window === 'undefined' || !window.adsbygoogle) {
      console.warn('Google AdSense not loaded');
      setHasError(true);
      return;
    }

    // Intersection Observer for lazy loading
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isLoaded && !hasError) {
            setIsVisible(true);
            loadAd();
          }
        });
      },
      { threshold: 0.1 }
    );

    if (adRef.current) {
      observer.observe(adRef.current);
    }

    return () => {
      if (adRef.current) {
        observer.unobserve(adRef.current);
      }
    };
  }, [isLoaded, hasError]);

  const loadAd = () => {
    if (!adRef.current || testMode) return;

    try {
      // Push the ad to AdSense
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading AdSense ad:', error);
      setHasError(true);
    }
  };

  if (testMode) {
    return (
      <div 
        ref={adRef}
        className={`${styles.adContainer} ${styles.testMode} ${className}`}
        style={style}
        data-testid="adsense-test"
      >
        <div className={styles.testAd}>
          <div className={styles.testAdContent}>
            <h3>{t('ads.testAdTitle')}</h3>
            <p>{t('ads.testAdDescription')}</p>
            <div className={styles.testAdInfo}>
              <span>Ad Slot: {adSlot}</span>
              <span>Format: {adFormat}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className={`${styles.adContainer} ${styles.error} ${className}`} style={style}>
        <div className={styles.errorMessage}>
          <p>{t('ads.loadError')}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={adRef}
      className={`${styles.adContainer} ${className}`}
      style={style}
      data-ad-slot={adSlot}
      data-ad-format={adFormat}
      data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}
      data-full-width-responsive={responsive}
    >
      {!isLoaded && isVisible && (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>{t('ads.loading')}</p>
        </div>
      )}
      
      {!isVisible && (
        <div className={styles.placeholder}>
          <div className={styles.placeholderContent}></div>
        </div>
      )}
      
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={responsive}
      />
    </div>
  );
}
