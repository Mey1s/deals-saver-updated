'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import i18n from '@/i18n';
import { LANGUAGES, SUPPORTED_LANGUAGE_CODES } from '@/constants/languages';

export default function LanguageSwitcher() {
  const router = useRouter();
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [mounted, setMounted] = useState(false);
  const [changing, setChanging] = useState(false);

  // Initialize on mount and listen for language changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    setMounted(true);
    
    // Get language from different sources
    const htmlLang = document.documentElement.lang;
    const cookieLang = getCookie('NEXT_LOCALE');
    const localLang = localStorage.getItem('i18nextLng');
    const i18nLang = i18n.language;
    
    // Determine current language with preference order
    const detectedLang = i18nLang || cookieLang || localLang || htmlLang || navigator.language.split('-')[0];
    
    // Set current language if supported
    if (detectedLang && SUPPORTED_LANGUAGE_CODES.includes(detectedLang)) {
      setCurrentLanguage(detectedLang);
    }

    // Listen for language changes from other components
    const handleLanguageChanged = (lng: string) => {
      if (SUPPORTED_LANGUAGE_CODES.includes(lng)) {
        setCurrentLanguage(lng);
      }
    };

    i18n.on('languageChanged', handleLanguageChanged);
    
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  // Get cookie helper function
  const getCookie = (name: string): string | null => {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  };

  // Set cookie helper function
  const setCookie = (name: string, value: string, days = 365): void => {
    if (typeof document === 'undefined') return;
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    const expires = `; expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value}${expires}; path=/; sameSite=strict`;
  };

  // Change language without full page reload
  const changeLanguage = async (langCode: string): Promise<void> => {
    if (typeof window === 'undefined' || changing || langCode === currentLanguage) return;
    
    setChanging(true);
    
    try {
      // Update state for UI feedback immediately
      setCurrentLanguage(langCode);
      
      // Save language preference
      setCookie('NEXT_LOCALE', langCode);
      localStorage.setItem('i18nextLng', langCode);
      
      // Set HTML lang attribute and direction
      document.documentElement.lang = langCode;
      document.documentElement.dir = langCode === 'he' ? 'rtl' : 'ltr';
      
      // Update i18n - this must happen after setting the cookies and localStorage
      await i18n.changeLanguage(langCode);
      
      // Force a re-render of the page
      router.refresh();
      
      // Dispatch a custom event to notify other components
      window.dispatchEvent(new CustomEvent('languageChange', { detail: langCode }));
    } catch (error) {
      console.error('Error changing language:', error);
      // Revert UI state on error
      setCurrentLanguage(i18n.language);
    } finally {
      setChanging(false);
    }
  };

  // Handle select change
  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    changeLanguage(event.target.value);
  };

  // Avoid hydration issues
  if (!mounted) {
    return (
      <div className="relative min-w-[100px]">
        <select 
          className="w-full appearance-none bg-gray-200 dark:bg-gray-700 rounded-md px-3 py-2 pr-8 cursor-not-allowed"
          disabled
        >
          <option>{currentLanguage.toUpperCase()}</option>
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
          <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-w-[100px]">
      <select 
        value={currentLanguage}
        onChange={handleSelectChange}
        disabled={changing}
        className="w-full appearance-none bg-gray-200 dark:bg-gray-700 dark:text-gray-300 rounded-md px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
        aria-label="Select language"
      >
        {LANGUAGES.map(lang => (
          <option key={lang.code} value={lang.code}>
            {lang.flag} {lang.name}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
        <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
        </svg>
      </div>
    </div>
  );
} 