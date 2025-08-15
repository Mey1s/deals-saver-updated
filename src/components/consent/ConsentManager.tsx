'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './ConsentManager.module.css';

interface ConsentPreferences {
  analytics: boolean;
  marketing: boolean;
  necessary: boolean;
}

interface ConsentManagerProps {
  onConsentChange?: (preferences: ConsentPreferences) => void;
  showManageOptions?: boolean;
  variant?: '2-choices' | '3-choices';
}

export function ConsentManager({ 
  onConsentChange, 
  showManageOptions = true,
  variant = '3-choices'
}: ConsentManagerProps) {
  const { t } = useTranslation('common');
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState<ConsentPreferences>({
    analytics: false,
    marketing: false,
    necessary: true // Always true as it's necessary for site functionality
  });

  useEffect(() => {
    // Check if user has already made a consent decision
    const savedConsent = localStorage.getItem('user-consent');
    if (!savedConsent) {
      // Show consent banner after a short delay
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleConsent = (type: 'all' | 'necessary' | 'none') => {
    let newPreferences: ConsentPreferences;

    switch (type) {
      case 'all':
        newPreferences = {
          analytics: true,
          marketing: true,
          necessary: true
        };
        break;
      case 'necessary':
        newPreferences = {
          analytics: false,
          marketing: false,
          necessary: true
        };
        break;
      case 'none':
        newPreferences = {
          analytics: false,
          marketing: false,
          necessary: true
        };
        break;
      default:
        newPreferences = preferences;
    }

    setPreferences(newPreferences);
    saveConsent(newPreferences);
    setIsVisible(false);
    
    // Trigger Google CMP events
    triggerGoogleCMPEvents(newPreferences);
    
    if (onConsentChange) {
      onConsentChange(newPreferences);
    }
  };

  const handleCustomPreferences = () => {
    setShowDetails(true);
  };

  const handleSaveCustomPreferences = () => {
    saveConsent(preferences);
    setIsVisible(false);
    setShowDetails(false);
    
    // Trigger Google CMP events
    triggerGoogleCMPEvents(preferences);
    
    if (onConsentChange) {
      onConsentChange(preferences);
    }
  };

  const saveConsent = (consent: ConsentPreferences) => {
    const consentData = {
      preferences: consent,
      timestamp: new Date().toISOString(),
      version: '1.0'
    };
    
    localStorage.setItem('user-consent', JSON.stringify(consentData));
    
    // Set consent for Google AdSense
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: consent.analytics ? 'granted' : 'denied',
        ad_storage: consent.marketing ? 'granted' : 'denied',
        functionality_storage: 'granted',
        personalization_storage: consent.marketing ? 'granted' : 'denied',
        security_storage: 'granted'
      });
    }
  };

  const triggerGoogleCMPEvents = (consent: ConsentPreferences) => {
    // Trigger Google Tag Manager events if available
    if (typeof window !== 'undefined' && window.dataLayer) {
      window.dataLayer.push({
        event: 'consent_update',
        consent_state: {
          analytics: consent.analytics ? 'granted' : 'denied',
          marketing: consent.marketing ? 'granted' : 'denied',
          necessary: 'granted'
        }
      });
    }
  };

  const isEEAUser = () => {
    // Simple check - you might want to use a more sophisticated geo-detection service
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const eeaTimezones = [
      'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Rome',
      'Europe/Madrid', 'Europe/Amsterdam', 'Europe/Brussels', 'Europe/Vienna',
      'Europe/Zurich', 'Europe/Stockholm', 'Europe/Oslo', 'Europe/Copenhagen',
      'Europe/Helsinki', 'Europe/Warsaw', 'Europe/Prague', 'Europe/Budapest'
    ];
    return eeaTimezones.includes(timezone);
  };

  // Don't show consent banner for non-EEA users
  if (!isEEAUser()) {
    return null;
  }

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
