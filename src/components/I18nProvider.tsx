'use client';

import { ReactNode, useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';

interface I18nProviderProps {
  children: ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps) {
  const [mounted, setMounted] = useState(false);
  
  // Initialize and sync language settings on mount
  useEffect(() => {
    setMounted(true);
    
    // Sync HTML lang and dir attributes with current language
    const syncLanguageAttributes = (lng: string = i18n.language) => {
      // Set language attribute
      document.documentElement.lang = lng;
      // Set direction attribute
      document.documentElement.dir = lng === 'he' ? 'rtl' : 'ltr';
    };
    
    // Initial sync
    syncLanguageAttributes();
    
    // Listen for language changes from i18n
    const handleLanguageChanged = (lng: string) => {
      syncLanguageAttributes(lng);
    };
    
    i18n.on('languageChanged', handleLanguageChanged);
    
    // Listen for custom language change events from LanguageSwitcher
    const handleCustomLanguageChange = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail) {
        syncLanguageAttributes(customEvent.detail);
      }
    };
    
    window.addEventListener('languageChange', handleCustomLanguageChange);
    
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
      window.removeEventListener('languageChange', handleCustomLanguageChange);
    };
  }, []);

  // Return a placeholder until client-side code is ready
  // This prevents flickering during hydration
  if (!mounted) {
    return <>{children}</>;
  }

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
} 