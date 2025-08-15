'use client';

import { useEffect, useState } from 'react';
import { ConsentManager } from './ConsentManager';

interface GoogleCMPProps {
  variant?: '2-choices' | '3-choices';
  showManageOptions?: boolean;
  onConsentChange?: (preferences: any) => void;
}

export function GoogleCMP({ 
  variant = '3-choices',
  showManageOptions = true,
  onConsentChange 
}: GoogleCMPProps) {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Initialize Google CMP
    initializeGoogleCMP();
  }, []);

  const initializeGoogleCMP = () => {
    if (typeof window === 'undefined') return;

    // Set default consent state
    window.gtag = window.gtag || function() {
      (window.dataLayer = window.dataLayer || []).push(arguments);
    };

    // Initialize with default consent (denied)
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      functionality_storage: 'granted',
      personalization_storage: 'denied',
      security_storage: 'granted'
    });

    // Check for existing consent
    const savedConsent = localStorage.getItem('user-consent');
    if (savedConsent) {
      try {
        const consentData = JSON.parse(savedConsent);
        updateGoogleConsent(consentData.preferences);
      } catch (error) {
        console.error('Error parsing saved consent:', error);
      }
    }

    setIsInitialized(true);
  };

  const updateGoogleConsent = (preferences: any) => {
    if (typeof window === 'undefined' || !window.gtag) return;

    window.gtag('consent', 'update', {
      analytics_storage: preferences.analytics ? 'granted' : 'denied',
      ad_storage: preferences.marketing ? 'granted' : 'denied',
      functionality_storage: 'granted',
      personalization_storage: preferences.marketing ? 'granted' : 'denied',
      security_storage: 'granted'
    });

    // Trigger consent update event
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'consent_update',
        consent_state: {
          analytics: preferences.analytics ? 'granted' : 'denied',
          marketing: preferences.marketing ? 'granted' : 'denied',
          necessary: 'granted'
        }
      });
    }
  };

  const handleConsentChange = (preferences: any) => {
    updateGoogleConsent(preferences);
    
    if (onConsentChange) {
      onConsentChange(preferences);
    }
  };

  if (!isInitialized) {
    return null;
  }

  return (
    <ConsentManager
      variant={variant}
      showManageOptions={showManageOptions}
      onConsentChange={handleConsentChange}
    />
  );
}

// Google CMP Configuration
export const GoogleCMPConfig = {
  // CMP ID for Google certification
  cmpId: 1,
  cmpVersion: 1,
  
  // Default consent settings
  defaultConsent: {
    analytics: false,
    marketing: false,
    necessary: true
  },
  
  // Consent categories
  categories: {
    necessary: {
      title: 'Necessary Cookies',
      description: 'These cookies are essential for the website to function properly.'
    },
    analytics: {
      title: 'Analytics Cookies',
      description: 'These cookies help us understand how visitors interact with our website.'
    },
    marketing: {
      title: 'Marketing Cookies',
      description: 'These cookies are used to deliver personalized advertisements.'
    }
  }
};
