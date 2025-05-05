'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translations
import enCommon from './locales/en/common.json';
import heCommon from './locales/he/common.json';
import esCommon from './locales/es/common.json';
import enNotFound from './locales/en/not-found.json';
import heNotFound from './locales/he/not-found.json';
import esNotFound from './locales/es/not-found.json';

// Helper function to initialize only once
const initialize = () => {
  // Ensure detection order is sensible for client-side
  const detectionOrder = typeof window !== 'undefined' 
    ? ['cookie', 'localStorage', 'navigator', 'htmlTag']
    : ['htmlTag'];

  // Get initial language if in client
  const getInitialLanguage = () => {
    if (typeof window === 'undefined') return 'en';
    
    // Check cookies first
    const cookieMatch = document.cookie.match(/NEXT_LOCALE=([^;]+)/);
    if (cookieMatch && ['en', 'he', 'es'].includes(cookieMatch[1])) {
      return cookieMatch[1];
    }
    
    // Check localStorage
    const localLang = localStorage.getItem('i18nextLng');
    if (localLang && ['en', 'he', 'es'].includes(localLang)) {
      return localLang;
    }
    
    // Check HTML lang
    const htmlLang = document.documentElement.lang;
    if (htmlLang && ['en', 'he', 'es'].includes(htmlLang)) {
      return htmlLang;
    }
    
    // Fallback to browser language
    const navLang = navigator.language.split('-')[0];
    return ['en', 'he', 'es'].includes(navLang) ? navLang : 'en';
  };

  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        en: {
          common: enCommon,
          notFound: enNotFound
        },
        he: {
          common: heCommon,
          notFound: heNotFound
        },
        es: {
          common: esCommon,
          notFound: esNotFound
        },
      },
      fallbackLng: 'en',
      supportedLngs: ['en', 'he', 'es'],
      lng: typeof window !== 'undefined' ? getInitialLanguage() : 'en',
      load: 'languageOnly',
      cache: ['localStorage'],
      partialBundledLanguages: true,
      interpolation: {
        escapeValue: false, // React already escapes values
      },
      detection: {
        order: detectionOrder,
        lookupCookie: 'NEXT_LOCALE',
        lookupLocalStorage: 'i18nextLng',
        caches: ['localStorage', 'cookie'],
        cookieOptions: { path: '/', sameSite: 'strict' }
      },
      react: {
        useSuspense: false,
        bindI18n: 'languageChanged',
        transSupportBasicHtmlNodes: true,
        transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'p'],
      },
    });

  // Set document direction based on language
  if (typeof window !== 'undefined') {
    const setDocumentDirection = (lng: string) => {
      document.documentElement.dir = lng === 'he' ? 'rtl' : 'ltr';
      document.documentElement.lang = lng;
    };

    // Set initial direction
    setDocumentDirection(i18n.language);

    // Listen for language changes
    i18n.on('languageChanged', setDocumentDirection);
  }

  return i18n;
};

// Avoid multiple initializations
if (!i18n.isInitialized) {
  initialize();
}

// Export initialized instance
export default i18n; 