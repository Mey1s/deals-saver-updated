'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { LANGUAGES, SUPPORTED_LANGUAGE_CODES } from '@/constants/languages';

export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const { i18n } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [changing, setChanging] = useState(false);

  // Initialize language on mount
  useEffect(() => {
    setMounted(true);
    
    // Get current language from i18n instance or document
    const language = i18n.language || document.documentElement.lang || 'en';
    setCurrentLanguage(language);
    
    // Set document direction based on language
    updateDocumentDirection(language);

    // Listen for language changes
    const handleLanguageChanged = (lng: string) => {
        setCurrentLanguage(lng);
      updateDocumentDirection(lng);
    };

    i18n.on('languageChanged', handleLanguageChanged);
    
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, [i18n]);

  // Update document direction based on language (RTL for Hebrew)
  const updateDocumentDirection = (language: string) => {
    const dir = language === 'he' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;

    // Dispatch event for other components that need to respond to direction changes
    const event = new CustomEvent('directionChange', { detail: dir });
    window.dispatchEvent(event);
  };

  // Handle language change
  const handleSelectChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newLanguage = event.target.value;
    
    if (newLanguage === currentLanguage) return;
    
    setChanging(true);
    
    try {
      // Change language in i18next
      await i18n.changeLanguage(newLanguage);
      
      // Set document direction
      updateDocumentDirection(newLanguage);
      
      // Store language preference
      localStorage.setItem('i18nextLng', newLanguage);
      
      // Optionally reload the page to ensure all translations are applied
      // Only if needed for your application
      if (pathname === '/') {
        // On homepage, just reload the page
        window.location.reload();
      } else {
        // On other pages, redirect to the same path
        // Using window.location to ensure full page reload
        window.location.href = pathname;
      }
      
      // Emit custom event for any components that need to know about language changes
      const event = new CustomEvent('languageChange', { detail: newLanguage });
      window.dispatchEvent(event);
    } catch (error) {
      console.error('Error changing language:', error);
    } finally {
      setChanging(false);
    }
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
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-white">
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
        className="w-full appearance-none bg-gray-200 dark:bg-gray-700 dark:text-white rounded-md px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
        aria-label="Select language"
      >
        {LANGUAGES.map(lang => (
          <option key={lang.code} value={lang.code}>
            {lang.flag} {lang.name}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-white">
        <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
        </svg>
      </div>
    </div>
  );
} 