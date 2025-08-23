'use client';

import { useTranslation } from 'react-i18next';
import { AdSense } from './AdSense';
import { shouldShowAds } from '@/lib/utils/adsConfig';
import styles from './AdManager.module.css';

interface AdManagerProps {
  position: 'header' | 'sidebar' | 'content' | 'footer' | 'product' | 'category';
  className?: string;
  testMode?: boolean;
}

export function AdManager({ position, className = '', testMode = false }: AdManagerProps) {
  const { t } = useTranslation('common');

  // Ad slot configurations for different positions
  const adConfigs = {
    header: {
      slot: process.env.NEXT_PUBLIC_ADSENSE_HEADER_SLOT || 'header-ad',
      format: 'horizontal' as const,
      responsive: true
    },
    sidebar: {
      slot: process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT || 'sidebar-ad',
      format: 'vertical' as const,
      responsive: false
    },
    content: {
      slot: process.env.NEXT_PUBLIC_ADSENSE_CONTENT_SLOT || 'content-ad',
      format: 'rectangle' as const,
      responsive: true
    },
    footer: {
      slot: process.env.NEXT_PUBLIC_ADSENSE_FOOTER_SLOT || 'footer-ad',
      format: 'horizontal' as const,
      responsive: true
    },
    product: {
      slot: process.env.NEXT_PUBLIC_ADSENSE_PRODUCT_SLOT || 'product-ad',
      format: 'rectangle' as const,
      responsive: true
    },
    category: {
      slot: process.env.NEXT_PUBLIC_ADSENSE_CATEGORY_SLOT || 'category-ad',
      format: 'auto' as const,
      responsive: true
    }
  };

  const config = adConfigs[position];

  // Don't show ads if SHOW_ADS environment variable is set to false
  if (!shouldShowAds()) {
    return null;
  }

  // Don't show ads in development unless test mode is enabled
  if (process.env.NODE_ENV === 'development' && !testMode) {
    return null;
  }

  // Don't show ads if AdSense is not configured
  if (!process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID) {
    return null;
  }

  return (
    <div className={`${styles.adManager} ${styles[position]} ${className}`}>
      <AdSense
        adSlot={config.slot}
        adFormat={config.format}
        responsive={config.responsive}
        testMode={testMode}
        className={styles.adSense}
      />
    </div>
  );
}

// Specialized ad components for specific use cases
export function HeaderAd({ testMode = false }: { testMode?: boolean }) {
  return <AdManager position="header" testMode={testMode} />;
}

export function SidebarAd({ testMode = false }: { testMode?: boolean }) {
  return <AdManager position="sidebar" testMode={testMode} />;
}

export function ContentAd({ testMode = false }: { testMode?: boolean }) {
  return <AdManager position="content" testMode={testMode} />;
}

export function FooterAd({ testMode = false }: { testMode?: boolean }) {
  return <AdManager position="footer" testMode={testMode} />;
}

export function ProductAd({ testMode = false }: { testMode?: boolean }) {
  return <AdManager position="product" testMode={testMode} />;
}

export function CategoryAd({ testMode = false }: { testMode?: boolean }) {
  return <AdManager position="category" testMode={testMode} />;
}
