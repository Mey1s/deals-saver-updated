'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { memo, useCallback, useEffect, useState, useMemo } from 'react';
import ThemeSwitcher from './ThemeSwitcher';
import LanguageSwitcher from './LanguageSwitcher';
import { useTheme } from './ThemeProvider';

// Memoize child components to prevent unnecessary re-renders
const MemoizedThemeSwitcher = memo(ThemeSwitcher);
const MemoizedLanguageSwitcher = memo(LanguageSwitcher);

function SearchIcon({ className = 'w-6 h-6' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}

// Main Header component with optimization
function Header() {
  const { t, i18n } = useTranslation('common');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [currentLang, setCurrentLang] = useState('');
  const { theme } = useTheme();

  // Only run client-side code after mount
  useEffect(() => {
    setMounted(true);
    
    // Ensure we get the actual language from i18n
    const updateLanguage = () => {
      const lang = i18n.language || document.documentElement.lang || 'en';
      setCurrentLang(lang);
    };
    
    updateLanguage();
    
    // Initialize search query from URL
    const query = searchParams.get('search') || '';
    setSearchQuery(query);
    
    // Set up scroll handler with proper cleanup
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    // Listen for language changes from i18n
    const handleLanguageChanged = (lng: string) => {
      setCurrentLang(lng);
    };

    i18n.on('languageChanged', handleLanguageChanged);

    // Listen for custom language change events from the LanguageSwitcher
    const handleCustomLanguageChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail) {
        setCurrentLang(customEvent.detail);
      } else {
        updateLanguage();
      }
    };
    
    window.addEventListener('languageChange', handleCustomLanguageChange);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('languageChange', handleCustomLanguageChange);
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, [searchParams, i18n]);

  // Create URL with search query - memoized to prevent recreation
  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);
      return params.toString();
    },
    [searchParams]
  );

  // Handle search input
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Handle search submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?${createQueryString('search', searchQuery)}`);
    } else {
      router.push('/products');
    }
  };

  // Debounce search input - using a dedicated useEffect 
  useEffect(() => {
    if (!mounted || pathname !== '/products' || !searchQuery.trim()) return;
    
    const timeoutId = setTimeout(() => {
      router.push(`/products?${createQueryString('search', searchQuery)}`, { scroll: false });
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, pathname, router, createQueryString, mounted]);

  // Memoize the navigation links to prevent unnecessary re-renders
  const navLinks = useMemo(() => [
    { href: '/', label: 'common.home' },
    { href: '/products', label: 'common.products' },
    { href: '/categories', label: 'common.categories' },
    { href: '/admin/add-product', label: 'common.admin' }
  ], []);

  const headerClassName = useMemo(() => {
    console.log('Recalculating headerClassName with theme:', theme);
    // Use direct CSS classes based on the theme state
    return `sticky top-0 z-50 w-full transition-shadow duration-200 ${
      isScrolled ? 'shadow-md' : ''
    } ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'} backdrop-blur-sm`;
  }, [isScrolled, theme]);

  // Get RTL status directly from the document direction instead of inferring from language
  const isRtl = useMemo(() => {
    if (!mounted) return false;
    return document.documentElement.dir === 'rtl';
  }, [mounted, currentLang]);
  
  // Determine which logo to use based on the theme
  const logoSrc = useMemo(() => {
    return theme === 'dark' ? '/logos/logo-dark.png' : '/logos/logo-light.png';
  }, [theme]);

  if (!mounted) {
    return null; // Prevent layout shift during hydration
  }

  return (
    <header 
      className={headerClassName}
    >
      <div className={`container mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center ${isRtl ? 'rtl' : 'ltr'}`}>
        <div className="flex items-center mb-4 sm:mb-0">
          <Link href="/" className="flex items-center">
            <Image 
              src={logoSrc}
              alt={t('common.title')} 
              width={150} 
              height={50} 
              className="h-10 w-auto" 
              priority
            />
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 rtl:sm:space-x-reverse w-full sm:w-auto">
          <nav className="flex space-x-6 rtl:space-x-reverse">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium ${
                  pathname === link.href 
                    ? 'text-primary dark:text-primary-light font-semibold' 
                    : 'text-gray-900 dark:text-gray-100 hover:text-primary dark:hover:text-primary-light'
                }`}
              >
                {t(link.label)}
              </Link>
            ))}
          </nav>

          <form onSubmit={handleSearchSubmit} className="w-full sm:w-auto">
            <div className="relative">
              <input
                type="text"
                placeholder={t('common.search')}
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full min-w-[200px] rounded-full border border-gray-300 dark:border-gray-700 py-2 pl-4 pr-10 rtl:pl-10 rtl:pr-4 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:bg-gray-800 dark:text-white"
              />
              <button
                type="submit"
                className="absolute inset-y-0 right-0 rtl:left-0 rtl:right-auto flex items-center pr-3 rtl:pl-3 rtl:pr-0"
                aria-label={t('common.search')}
              >
                <SearchIcon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              </button>
            </div>
          </form>

          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <MemoizedThemeSwitcher />
            <MemoizedLanguageSwitcher />
          </div>
        </div>
      </div>
    </header>
  );
}

// Export memoized component to prevent unnecessary re-renders
export default memo(Header); 