'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './ConsentManager.module.css';

interface ConsentBannerProps {
  variant?: '2-choices' | '3-choices';
  onAcceptAll?: () => void;
  onNecessaryOnly?: () => void;
  onManageOptions?: () => void;
  onClose?: () => void;
  className?: string;
}

export function ConsentBanner({
  variant = '3-choices',
  onAcceptAll,
  onNecessaryOnly,
  onManageOptions,
  onClose,
  className = ''
}: ConsentBannerProps) {
  const { t } = useTranslation('common');

  return (
    <div className={`${styles.consentOverlay} ${className}`}>
      <div className={styles.consentBanner}>
        <div className={styles.consentContent}>
          <div className={styles.consentHeader}>
            <h2>{t('consent.title')}</h2>
            {onClose && (
              <button
                onClick={onClose}
                className={styles.closeButton}
                aria-label={t('consent.close')}
              >
                ×
              </button>
            )}
          </div>
          
          <div className={styles.consentDescription}>
            <p>{t('consent.description')}</p>
            <p>{t('consent.legalNotice')}</p>
          </div>

          <div className={styles.consentActions}>
            {variant === '2-choices' ? (
              <>
                <button
                  onClick={onAcceptAll}
                  className={`${styles.consentButton} ${styles.acceptAll}`}
                >
                  {t('consent.acceptAll')}
                </button>
                {onManageOptions && (
                  <button
                    onClick={onManageOptions}
                    className={`${styles.consentButton} ${styles.manageOptions}`}
                  >
                    {t('consent.manageOptions')}
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={onAcceptAll}
                  className={`${styles.consentButton} ${styles.acceptAll}`}
                >
                  {t('consent.acceptAll')}
                </button>
                <button
                  onClick={onNecessaryOnly}
                  className={`${styles.consentButton} ${styles.necessaryOnly}`}
                >
                  {t('consent.necessaryOnly')}
                </button>
                {onManageOptions && (
                  <button
                    onClick={onManageOptions}
                    className={`${styles.consentButton} ${styles.manageOptions}`}
                  >
                    {t('consent.manageOptions')}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Specialized banner components for different use cases
export function TwoChoiceBanner(props: Omit<ConsentBannerProps, 'variant'>) {
  return <ConsentBanner variant="2-choices" {...props} />;
}

export function ThreeChoiceBanner(props: Omit<ConsentBannerProps, 'variant'>) {
  return <ConsentBanner variant="3-choices" {...props} />;
}
