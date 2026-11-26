'use client';

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { AdFormat } from '@/lib/utils/adsConfig';
import styles from './AdSense.module.css';

interface AdSenseProps {
  client: string;
  adSlot: string;
  adFormat?: AdFormat;
  responsive?: boolean;
  testMode?: boolean;
  className?: string;
}

/**
 * One AdSense ad unit. The adsbygoogle.js script is loaded once in the root layout;
 * pushing to the queue before it finishes loading is fine — it is processed on load.
 * Remount (change `key`) to request a fresh ad, e.g. on client-side navigation.
 */
export function AdSense({ client, adSlot, adFormat = 'auto', responsive = true, testMode = false, className = '' }: AdSenseProps) {
  const { t } = useTranslation('common');
  const insRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    const ins = insRef.current;
    // Guard against React strict mode / re-renders pushing the same slot twice.
    if (testMode || !ins || ins.dataset.adsbygoogleStatus || ins.dataset.pushed) return;
    ins.dataset.pushed = 'true';
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.warn('[ads] could not request ad:', error);
    }
  }, [testMode]);

  return (
    <aside className={`${styles.slot} ${className}`} aria-label={t('ads.label')}>
      <span className={styles.label}>{t('ads.label')}</span>
      {testMode ? (
        <div className={styles.test}>
          {t('ads.testAdTitle')} · slot {adSlot} · {adFormat}
        </div>
      ) : (
        <ins
          ref={insRef}
          className={`adsbygoogle ${styles.ins}`}
          data-ad-client={client}
          data-ad-slot={adSlot}
          data-ad-format={adFormat}
          data-full-width-responsive={responsive ? 'true' : 'false'}
          {...(process.env.NODE_ENV !== 'production' ? { 'data-adtest': 'on' } : {})}
        />
      )}
    </aside>
  );
}
