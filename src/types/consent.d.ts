// Google Analytics and Tag Manager types
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

// Consent preference types
export interface ConsentPreferences {
  analytics: boolean;
  marketing: boolean;
  necessary: boolean;
}

// Consent data structure
export interface ConsentData {
  preferences: ConsentPreferences;
  timestamp: string;
  version: string;
}

// Google CMP consent states
export type ConsentState = 'granted' | 'denied' | 'default';

// Google Analytics consent configuration
export interface GoogleConsentConfig {
  analytics_storage: ConsentState;
  ad_storage: ConsentState;
  functionality_storage: ConsentState;
  personalization_storage: ConsentState;
  security_storage: ConsentState;
}

// CMP event types
export interface CMPEvent {
  event: string;
  consent_state?: {
    analytics: ConsentState;
    marketing: ConsentState;
    necessary: ConsentState;
  };
}

// Consent category types
export interface ConsentCategory {
  title: string;
  description: string;
  required?: boolean;
}

// CMP configuration
export interface CMPConfig {
  cmpId: number;
  cmpVersion: number;
  defaultConsent: ConsentPreferences;
  categories: {
    necessary: ConsentCategory;
    analytics: ConsentCategory;
    marketing: ConsentCategory;
  };
}

// Geo-location types for EEA detection
export interface GeoLocation {
  country: string;
  region?: string;
  timezone: string;
}

// Consent banner variants
export type ConsentVariant = '2-choices' | '3-choices';

// Consent manager props
export interface ConsentManagerProps {
  onConsentChange?: (preferences: ConsentPreferences) => void;
  showManageOptions?: boolean;
  variant?: ConsentVariant;
}

// Google CMP props
export interface GoogleCMPProps {
  variant?: ConsentVariant;
  showManageOptions?: boolean;
  onConsentChange?: (preferences: ConsentPreferences) => void;
}

// Consent utility functions
export interface ConsentUtils {
  isEEAUser: () => boolean;
  saveConsent: (consent: ConsentPreferences) => void;
  loadConsent: () => ConsentData | null;
  updateGoogleConsent: (preferences: ConsentPreferences) => void;
  triggerCMPEvents: (preferences: ConsentPreferences) => void;
}
