/**
 * Google Consent Mode v2.
 *
 * Defaults are set by CONSENT_BOOTSTRAP in <head>, before any Google script loads:
 *   - EEA, UK and Switzerland: everything optional is denied until the visitor chooses.
 *   - Everywhere else: granted (opt-out model); visitors can still change it via "Cookie settings".
 * A saved choice in localStorage is re-applied immediately on every page load.
 */

export interface ConsentPreferences {
  analytics: boolean;
  marketing: boolean;
  necessary: boolean;
}

export const CONSENT_STORAGE_KEY = 'user-consent';
export const OPEN_CONSENT_EVENT = 'open-consent-settings';

/** ISO codes where consent must be collected before ads/analytics storage (EEA + UK + CH). */
export const CONSENT_REQUIRED_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT',
  'LV', 'LI', 'LT', 'LU', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB', 'CH',
];

/** Time zones of those regions; used client-side to decide whether to show the banner. */
const CONSENT_REQUIRED_TIMEZONES = new Set([
  'Europe/Vienna', 'Europe/Brussels', 'Europe/Sofia', 'Europe/Zagreb', 'Asia/Nicosia', 'Asia/Famagusta',
  'Europe/Nicosia', 'Europe/Prague', 'Europe/Copenhagen', 'Europe/Tallinn', 'Europe/Helsinki',
  'Europe/Mariehamn', 'Europe/Paris', 'Europe/Berlin', 'Europe/Busingen', 'Europe/Athens',
  'Europe/Budapest', 'Atlantic/Reykjavik', 'Europe/Dublin', 'Europe/Rome', 'Europe/Riga',
  'Europe/Vaduz', 'Europe/Vilnius', 'Europe/Luxembourg', 'Europe/Malta', 'Europe/Amsterdam',
  'Europe/Oslo', 'Arctic/Longyearbyen', 'Europe/Warsaw', 'Europe/Lisbon', 'Atlantic/Madeira',
  'Atlantic/Azores', 'Europe/Bucharest', 'Europe/Bratislava', 'Europe/Ljubljana', 'Europe/Madrid',
  'Africa/Ceuta', 'Atlantic/Canary', 'Europe/Stockholm', 'Europe/London', 'Europe/Belfast',
  'Europe/Guernsey', 'Europe/Jersey', 'Europe/Isle_of_Man', 'Europe/Gibraltar', 'Europe/Zurich',
  'Europe/Monaco', 'Europe/San_Marino', 'Europe/Vatican', 'Europe/Andorra',
]);

export function inConsentRequiredRegion(): boolean {
  try {
    return CONSENT_REQUIRED_TIMEZONES.has(Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch {
    return true; // can't tell: ask
  }
}

function signals(p: Pick<ConsentPreferences, 'analytics' | 'marketing'>) {
  const ads = p.marketing ? 'granted' : 'denied';
  return {
    analytics_storage: p.analytics ? 'granted' : 'denied',
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
    personalization_storage: ads,
    functionality_storage: 'granted',
    security_storage: 'granted',
  };
}

export function loadConsent(): ConsentPreferences | null {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    return raw ? (JSON.parse(raw).preferences as ConsentPreferences) : null;
  } catch {
    return null;
  }
}

/** Save the visitor's choice and send it to Google tags. */
export function applyConsent(preferences: ConsentPreferences) {
  try {
    localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({ preferences, timestamp: new Date().toISOString(), version: '2.0' })
    );
  } catch {
    /* storage blocked: still apply for this page view */
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };
  window.gtag('consent', 'update', signals(preferences));
  window.dataLayer.push({ event: 'consent_update' });
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

const DENIED = signals({ analytics: false, marketing: false });
const GRANTED = signals({ analytics: true, marketing: true });

/** Inline <head> script: consent defaults + saved choice, before Google tags load. */
export const CONSENT_BOOTSTRAP = `(function(){window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};
gtag('consent','default',${JSON.stringify({ ...DENIED, region: CONSENT_REQUIRED_REGIONS, wait_for_update: 500 })});
gtag('consent','default',${JSON.stringify(GRANTED)});
gtag('set','ads_data_redaction',true);
try{var s=JSON.parse(localStorage.getItem('${CONSENT_STORAGE_KEY}')||'null');if(s&&s.preferences){var p=s.preferences,a=p.marketing?'granted':'denied';
gtag('consent','update',{analytics_storage:p.analytics?'granted':'denied',ad_storage:a,ad_user_data:a,ad_personalization:a,personalization_storage:a,functionality_storage:'granted',security_storage:'granted'})}}catch(e){}})();`;
