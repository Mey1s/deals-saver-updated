'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  applyConsent,
  inConsentRequiredRegion,
  loadConsent,
  OPEN_CONSENT_EVENT,
  type ConsentPreferences,
} from '@/lib/consent';
import styles from './ConsentManager.module.css';

interface ConsentManagerProps {
  onConsentChange?: (preferences: ConsentPreferences) => void;
  showManageOptions?: boolean;
  variant?: '2-choices' | '3-choices';
}

const ALL: ConsentPreferences = { analytics: true, marketing: true, necessary: true };
const NECESSARY: ConsentPreferences = { analytics: false, marketing: false, necessary: true };

/**
 * Cookie banner. Shown automatically on a first visit from the EEA, UK or Switzerland
 * (where consent is denied by default), and to anyone who clicks "Cookie settings".
 */
export function ConsentManager({ onConsentChange, showManageOptions = true, variant = '3-choices' }: ConsentManagerProps) {
  const { t } = useTranslation('common');
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState<ConsentPreferences>(NECESSARY);

  useEffect(() => {
    const saved = loadConsent();
    if (saved) setPreferences({ ...saved, necessary: true });

    const open = () => {
      setIsVisible(true);
      setShowDetails(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);

    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!saved && inConsentRequiredRegion()) timer = setTimeout(() => setIsVisible(true), 1000);
    return () => {
      window.removeEventListener(OPEN_CONSENT_EVENT, open);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const commit = (next: ConsentPreferences) => {
    setPreferences(next);
    applyConsent(next);
    setIsVisible(false);
    setShowDetails(false);
    onConsentChange?.(next);
  };

  const handleConsent = (type: 'all' | 'necessary') => commit(type === 'all' ? ALL : NECESSARY);
  const handleCustomPreferences = () => setShowDetails(true);
  const handleSaveCustomPreferences = () => commit(preferences);

  if (!isVisible) {
    return null;
  }

  return (
    <>
      {/* Consent Banner */}
      <div className={styles.consentOverlay}>
        <div className={styles.consentBanner}>
          <div className={styles.consentContent}>
            <div className={styles.consentHeader}>
              <h2>{t('consent.title')}</h2>
              <button
                onClick={() => setIsVisible(false)}
                className={styles.closeButton}
                aria-label={t('consent.close')}
              >
                ×
              </button>
            </div>
            
            <div className={styles.consentDescription}>
              <p>{t('consent.description')}</p>
              <p>{t('consent.legalNotice')}</p>
            </div>

            <div className={styles.consentActions}>
              {variant === '2-choices' ? (
                <>
                  <button
                    onClick={() => handleConsent('all')}
                    className={`${styles.consentButton} ${styles.acceptAll}`}
                  >
                    {t('consent.acceptAll')}
                  </button>
                  {showManageOptions && (
                    <button
                      onClick={handleCustomPreferences}
                      className={`${styles.consentButton} ${styles.manageOptions}`}
                    >
                      {t('consent.manageOptions')}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleConsent('all')}
                    className={`${styles.consentButton} ${styles.acceptAll}`}
                  >
                    {t('consent.acceptAll')}
                  </button>
                  <button
                    onClick={() => handleConsent('necessary')}
                    className={`${styles.consentButton} ${styles.necessaryOnly}`}
                  >
                    {t('consent.necessaryOnly')}
                  </button>
                  {showManageOptions && (
                    <button
                      onClick={handleCustomPreferences}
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

      {/* Detailed Preferences Modal */}
      {showDetails && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>{t('consent.customizePreferences')}</h3>
              <button
                onClick={() => setShowDetails(false)}
                className={styles.closeButton}
                aria-label={t('consent.close')}
              >
                ×
              </button>
            </div>
            
            <div className={styles.modalContent}>
              <div className={styles.preferenceItem}>
                <div className={styles.preferenceHeader}>
                  <label className={styles.preferenceLabel}>
                    <input
                      type="checkbox"
                      checked={preferences.necessary}
                      disabled
                      className={styles.preferenceCheckbox}
                    />
                    <span className={styles.preferenceTitle}>
                      {t('consent.necessary.title')}
                    </span>
                  </label>
                </div>
                <p className={styles.preferenceDescription}>
                  {t('consent.necessary.description')}
                </p>
              </div>

              <div className={styles.preferenceItem}>
                <div className={styles.preferenceHeader}>
                  <label className={styles.preferenceLabel}>
                    <input
                      type="checkbox"
                      checked={preferences.analytics}
                      onChange={(e) => setPreferences(prev => ({
                        ...prev,
                        analytics: e.target.checked
                      }))}
                      className={styles.preferenceCheckbox}
                    />
                    <span className={styles.preferenceTitle}>
                      {t('consent.analytics.title')}
                    </span>
                  </label>
                </div>
                <p className={styles.preferenceDescription}>
                  {t('consent.analytics.description')}
                </p>
              </div>

              <div className={styles.preferenceItem}>
                <div className={styles.preferenceHeader}>
                  <label className={styles.preferenceLabel}>
                    <input
                      type="checkbox"
                      checked={preferences.marketing}
                      onChange={(e) => setPreferences(prev => ({
                        ...prev,
                        marketing: e.target.checked
                      }))}
                      className={styles.preferenceCheckbox}
                    />
                    <span className={styles.preferenceTitle}>
                      {t('consent.marketing.title')}
                    </span>
                  </label>
                </div>
                <p className={styles.preferenceDescription}>
                  {t('consent.marketing.description')}
                </p>
              </div>
            </div>

            <div className={styles.modalActions}>
              <button
                onClick={handleSaveCustomPreferences}
                className={`${styles.consentButton} ${styles.savePreferences}`}
              >
                {t('consent.savePreferences')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
