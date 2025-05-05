'use client';

import React, { memo, useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import ThemeSwitcher from './ThemeSwitcher';
import LanguageSwitcher from './LanguageSwitcher';
import { useTheme } from './ThemeProvider';
import styles from './Header.module.css';
import ThemeAwareImage from './ThemeAwareImage';

// Product suggestion type
interface ProductSuggestion {
  _id: string;
  name: string;
  description?: string;
  asin: string;
  image?: string | null;
  video?: string | null;
  price: number;
  discount?: number;
}

// Memoize child components to prevent unnecessary re-renders
const MemoizedThemeSwitcher = memo(ThemeSwitcher);
const MemoizedLanguageSwitcher = memo(LanguageSwitcher);

function SearchIcon({ className = styles.svgIcon }) {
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
  const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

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
    
    // Close suggestions when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current && 
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    
    window.addEventListener('languageChange', handleCustomLanguageChange);
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('languageChange', handleCustomLanguageChange);
      document.removeEventListener('mousedown', handleClickOutside);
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

  // Fetch autocomplete suggestions
  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query || query.length < 2) {
      setSuggestions([]);
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await fetch(`/api/products/autocomplete?q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error('Failed to fetch suggestions');
      
      const data = await response.json();
      setSuggestions(data.suggestions || []);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle search input
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // Show suggestions when user types
    setShowSuggestions(value.length > 0);
  };

  // Handle search submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (searchQuery.trim()) {
      router.push(`/products?${createQueryString('search', searchQuery)}`);
    } else {
      router.push('/products');
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: ProductSuggestion) => {
    setShowSuggestions(false);
    router.push(`/products/${suggestion.asin}`);
  };

  // Debounce search input for autocomplete suggestions
  useEffect(() => {
    if (!mounted || !searchQuery.trim()) {
      setSuggestions([]);
      return;
    }
    
    const timeoutId = setTimeout(() => {
      fetchSuggestions(searchQuery);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, fetchSuggestions, mounted]);

  // Debounce search input for URL update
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

  const headerClasses = useMemo(() => {
    const classes = [styles.header];
    
    if (isScrolled) {
      classes.push(styles.scrolled);
    }
    
    if (theme === 'dark') {
      classes.push(styles.dark);
    } else {
      classes.push(styles.light);
    }
    
    return classes.join(' ');
  }, [isScrolled, theme]);

  // Get RTL status directly from the document direction instead of inferring from language
  const isRtl = useMemo(() => {
    if (!mounted) return false;
    return document.documentElement.dir === 'rtl';
  }, [mounted, currentLang]);
  
  if (!mounted) {
    return null; // Prevent layout shift during hydration
  }

  // Create container class based on direction
  const containerClass = `${styles.container} ${isRtl ? styles.rtl : styles.ltr}`;
  
  // Prepare search input and button classes based on direction
  const searchInputClass = `${styles.searchInput} ${theme === 'dark' ? styles.dark : ''} ${isRtl ? styles.searchInputRtl : ''}`;
  const searchButtonClass = `${styles.searchButton} ${theme === 'dark' ? styles.dark : ''} ${isRtl ? styles.searchButtonRtl : ''}`;
  
  // Prepare icon container and spacer classes based on direction
  const iconSpacerClass = isRtl ? styles.iconSpacerRtl : styles.iconSpacer;
  
  // Prepare navigation content classes based on direction
  const navContentClass = `${styles.navContent} ${isRtl ? styles.navContentRtl : ''}`;

  // Suggestions container class
  const suggestionsContainerClass = `${styles.suggestionsContainer} ${theme === 'dark' ? styles.dark : ''}`;

  return (
    <header className={headerClasses}>
      <div className={containerClass}>
        <div className={styles.logoContainer}>
          <Link href="/" className={styles.logoLink}>
            <ThemeAwareImage 
              lightSrc="/logos/logo-light.png"
              darkSrc="/logos/logo-dark.png"
              alt={t('common.title')}
              width={180} 
              height={60}
              className={styles.logo}
              priority={true}
            />
          </Link>
        </div>

        <div className={styles.navContainer}>
          <nav className={styles.navigation}>
            {navLinks.map((link, index) => (
              <React.Fragment key={link.href}>
                {index > 0 && <span className={isRtl ? styles.spacerRtl : styles.spacer} />}
                <Link
                  href={link.href}
                  className={`${styles.navLink} ${
                    pathname === link.href 
                      ? `${styles.navLinkActive} ${theme === 'dark' ? styles.dark : ''}` 
                      : `${styles.navLinkNormal} ${theme === 'dark' ? styles.dark : ''}`
                  }`}
                >
                  {t(link.label)}
                </Link>
              </React.Fragment>
            ))}
          </nav>

          <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
            <div className={styles.searchContainer} ref={searchContainerRef}>
              <input
                type="text"
                placeholder={t('common.search')}
                value={searchQuery}
                onChange={handleSearchChange}
                className={searchInputClass}
                onFocus={() => setShowSuggestions(searchQuery.length > 0)}
              />
              <button
                type="submit"
                className={searchButtonClass}
                aria-label={t('common.search')}
              >
                <SearchIcon className={`${styles.searchIcon} ${theme === 'dark' ? styles.dark : ''}`} />
              </button>
              
              {/* Autocomplete suggestions */}
              {showSuggestions && (
                <div className={suggestionsContainerClass}>
                  {isLoading ? (
                    <div className={`${styles.noSuggestions} ${theme === 'dark' ? styles.dark : ''}`}>
                      {t('common.loading')}...
                    </div>
                  ) : suggestions.length > 0 ? (
                    suggestions.map((suggestion) => (
                      <div
                        key={suggestion._id}
                        className={`${styles.suggestionItem} ${theme === 'dark' ? styles.dark : ''}`}
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        {suggestion.image ? (
                          <img 
                            src={suggestion.image} 
                            alt={suggestion.name}
                            className={`${styles.suggestionImage} ${theme === 'dark' ? styles.dark : ''}`}
                            onError={(e) => {
                              // Replace with placeholder on error
                              const imgElement = e.target as HTMLImageElement;
                              imgElement.style.display = 'none';
                              
                              // Find the placeholder element and show it
                              const placeholderElement = imgElement.nextElementSibling as HTMLDivElement;
                              if (placeholderElement) {
                                placeholderElement.style.display = 'flex';
                              }
                            }}
                          />
                        ) : null}
                        <div 
                          className={`${styles.suggestionImagePlaceholder} ${theme === 'dark' ? styles.dark : ''}`}
                          style={{ display: suggestion.image ? 'none' : 'flex' }}
                        >
                          {suggestion.name.charAt(0)}
                        </div>
                        <div className={styles.suggestionContent}>
                          <div className={`${styles.suggestionTitle} ${theme === 'dark' ? styles.dark : ''}`}>
                            {suggestion.name}
                            {suggestion.video && (
                              <span className={styles.videoIndicator} title={t('common.videoUrls')}>
                                <svg 
                                  xmlns="http://www.w3.org/2000/svg" 
                                  viewBox="0 0 24 24" 
                                  fill="currentColor" 
                                  className={styles.videoIcon}
                                >
                                  <path d="M8 6.82v10.36c0 .79.87 1.27 1.54.84l8.14-5.18c.62-.39.62-1.29 0-1.69L9.54 5.98C8.87 5.55 8 6.03 8 6.82z"/>
                                </svg>
                              </span>
                            )}
                          </div>
                          {suggestion.description && (
                            <div className={`${styles.suggestionDesc} ${theme === 'dark' ? styles.dark : ''}`}>
                              {suggestion.description}
                            </div>
                          )}
                          <div className={`${styles.suggestionId} ${theme === 'dark' ? styles.dark : ''}`}>
                            {suggestion.asin}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : searchQuery.length > 1 ? (
                    <div className={`${styles.noSuggestions} ${theme === 'dark' ? styles.dark : ''}`}>
                      {t('common.noResults')}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </form>

          <div className={styles.iconContainer}>
            <MemoizedThemeSwitcher />
            <span className={iconSpacerClass} />
            <MemoizedLanguageSwitcher />
          </div>
        </div>
      </div>
    </header>
  );
}

// Export memoized component to prevent unnecessary re-renders
export default memo(Header);