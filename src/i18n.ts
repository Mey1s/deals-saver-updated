import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enCommon from './locales/en/common.json';
import enNotFound from './locales/en/not-found.json';

/**
 * The site is English-only. UI strings still live in src/locales/en so copy
 * is edited in one place; to add a language later, add a locale folder and
 * register it in `resources`.
 */
if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: { en: { common: enCommon, notFound: enNotFound } },
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['en'],
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
}

export default i18n;
