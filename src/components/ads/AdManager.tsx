'use client';

import { usePathname } from 'next/navigation';
import { AdSense } from './AdSense';
import {
  AD_FORMATS,
  adSlotFor,
  adsAllowedOn,
  adsenseClientId,
  adsTestMode,
  shouldShowAds,
  type AdPosition,
} from '@/lib/utils/adsConfig';
import styles from './AdManager.module.css';

interface AdManagerProps {
  position: AdPosition;
  className?: string;
  /** Show a labelled placeholder instead of a real ad. Defaults to NEXT_PUBLIC_ADS_TEST_MODE. */
  testMode?: boolean;
}

/**
 * Renders the ad unit configured for a position, or nothing when ads are off, the
 * position has no real ad unit ID, or the current route must not carry ads.
 */
export function AdManager({ position, className = '', testMode = adsTestMode() }: AdManagerProps) {
  const pathname = usePathname();
  const client = adsenseClientId();
  const slot = adSlotFor(position);

  if (!adsAllowedOn(pathname)) return null;
  if (!testMode && (!shouldShowAds() || !client || !slot)) return null;

  const { format, responsive } = AD_FORMATS[position];
  return (
    <div className={`${styles.adManager} ${styles[position]} ${className}`}>
      <AdSense
        // New key per route so persistent slots (header/footer) request a fresh ad after navigation.
        key={pathname}
        client={client ?? 'ca-pub-test'}
        adSlot={slot ?? `${position}-placeholder`}
        adFormat={format}
        responsive={responsive}
        testMode={testMode}
      />
    </div>
  );
}

export const HeaderAd = () => <AdManager position="header" />;
export const SidebarAd = () => <AdManager position="sidebar" />;
export const ContentAd = () => <AdManager position="content" />;
export const FooterAd = () => <AdManager position="footer" />;
export const ProductAd = () => <AdManager position="product" />;
export const CategoryAd = () => <AdManager position="category" />;
