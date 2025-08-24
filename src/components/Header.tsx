'use client';

import React, { memo, useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import ThemeSwitcher from './ThemeSwitcher';
import { useTheme } from './ThemeProvider';
import styles from './Header.module.css';
import ThemeAwareImage from './ThemeAwareImage';
import AccessibleLink from './AccessibleLink';
import xss from '@/lib/security/xss';
// import LanguageSwitcher from './LanguageSwitcher';

// Product suggestion type
interface ProductSuggestion {
  _id: string;
  name: string;
  description?: string;
  asin: string;
  image?: string | null;
  price: number;
  discount?: number;
}

// Memoize child components to prevent unnecessary re-renders
// const MemoizedThemeSwitcher = memo(ThemeSwitcher);
// const MemoizedLanguageSwitcher = memo(LanguageSwitcher);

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

function MenuIcon({ className = styles.svgIcon, onClick }: { className?: string, onClick?: () => void }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      onClick={onClick}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );
}

function CloseIcon({ className = styles.svgIcon, onClick }: { className?: string, onClick?: () => void }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      onClick={onClick}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M6 18L18 6M6 6l12 12"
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Function to check admin status
  const checkAdminStatus = useCallback(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((data) => {
        // Only log in development
        if (process.env.NODE_ENV === 'development') {
          console.log('[Header] Session data:', data);
        }
        setIsAdmin(Boolean(data?.isAdmin));
      })
      .catch((error) => {
        console.error('[Header] Session check failed:', error);
        setIsAdmin(false);
      });
  }, []);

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

    // Check admin session on mount
    checkAdminStatus();

    // Listen for login events to refresh admin status
    const handleLoginEvent = () => {
      if (process.env.NODE_ENV === 'development') {
        console.log('[Header] Login event detected, refreshing admin status');
      }
      checkAdminStatus();
    };

    window.addEventListener('userLoggedIn', handleLoginEvent);
    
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

      // Close mobile menu when clicking outside
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node) &&
        !(event.target as Element).closest(`.${styles.menuIconContainer}`)
      ) {
        setMobileMenuOpen(false);
      }
    };
    
    window.addEventListener('languageChange', handleCustomLanguageChange);
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleClickOutside);
    
    // Close mobile menu on resize to desktop size
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    
    window.addEventListener('resize', handleResize);
    
    // Run resize handler once on mount to ensure proper state
    handleResize();
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('languageChange', handleCustomLanguageChange);
      window.removeEventListener('userLoggedIn', handleLoginEvent);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', handleResize);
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
      console.log({data});
      setSuggestions(data.suggestions || []);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle search input with sanitization for XSS prevention
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Sanitize the input to prevent XSS attacks
    const value = xss.sanitize(e.target.value);
    setSearchQuery(value);
    fetchSuggestions(value);
    setShowSuggestions(value.length > 0);
  };

  // Handle keyboard interactions for accessibility
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // ESC key closes dropdowns and modals
    if (event.key === 'Escape') {
      setShowSuggestions(false);
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        // Return focus to the menu button after closing
        const menuButton = document.querySelector('[aria-label="Toggle menu"]') as HTMLElement;
        if (menuButton) menuButton.focus();
      }
    }
    
    // Handle arrow key navigation in search suggestions
    if (showSuggestions && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      const suggestions = document.querySelectorAll(`.${styles.suggestionItem}`);
      if (suggestions.length === 0) return;
      
      // Find currently focused element
      const focusedElement = document.activeElement;
      const focusedIndex = Array.from(suggestions).findIndex(el => el === focusedElement);
      
      let nextIndex = 0;
      if (event.key === 'ArrowDown') {
        nextIndex = focusedIndex < suggestions.length - 1 ? focusedIndex + 1 : 0;
      } else { // ArrowUp
        nextIndex = focusedIndex > 0 ? focusedIndex - 1 : suggestions.length - 1;
      }
      
      // Focus the next/previous suggestion
      (suggestions[nextIndex] as HTMLElement).focus();
      event.preventDefault();
    }
  }, [mobileMenuOpen, showSuggestions, styles.suggestionItem]);

  // Handle search submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (searchQuery.trim()) {
      router.push(`/products?${createQueryString('search', searchQuery)}`);
    } else {
      router.push('/products');
    }
    // Close mobile menu if open
    setMobileMenuOpen(false);
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: ProductSuggestion) => {
    setShowSuggestions(false);
    router.push(`/products/${suggestion.asin}`);
    // Close mobile menu if open
    setMobileMenuOpen(false);
  };

  // Handle mobile nav link click
  const handleNavLinkClick = () => {
    setMobileMenuOpen(false);
  };

  // Toggle mobile menu with proper focus management
  const toggleMobileMenu = () => {
    const newMenuState = !mobileMenuOpen;
    setMobileMenuOpen(newMenuState);
    
    // Set focus appropriately when menu opens/closes
    if (newMenuState && mobileMenuRef.current) {
      // Focus first focusable element in the menu when opening
      setTimeout(() => {
        const firstFocusable = mobileMenuRef.current?.querySelector(
          'a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
        ) as HTMLElement;
        if (firstFocusable) firstFocusable.focus();
        
        // Announce to screen readers using the global function from AccessibilityManager
        (window as any).announceToScreenReader?.(mobileMenuOpen ? 'Menu closed' : 'Menu opened');
      }, 100);
    }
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
  // Desktop navigation - essential links only
  const desktopNavLinks = useMemo(() => [
    { href: '/', label: 'common.home' },
    { href: '/products', label: 'common.products' },
    { href: '/categories', label: 'common.categories' },
    { href: '/guides', label: 'Guides' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/faq', label: 'FAQ' },
    { href: '/about', label: 'common.about' },
  ], []);
  
  // Mobile navigation - all links
  const mobileNavLinks = useMemo(() => [
    { href: '/', label: 'common.home' },
    { href: '/products', label: 'common.products' },
    { href: '/categories', label: 'common.categories' },
    { href: '/guides', label: 'Guides' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/faq', label: 'FAQ' },
    { href: '/about', label: 'common.about' },
    // admin link is appended conditionally below
  ], []);

  const fullDesktopNavLinks = useMemo(() => {
    if (isAdmin) {
      return [...desktopNavLinks, { href: '/admin/add-product', label: 'common.admin' }];
    }
    return desktopNavLinks;
  }, [isAdmin, desktopNavLinks]);
  
  const fullMobileNavLinks = useMemo(() => {
    if (isAdmin) {
      return [...mobileNavLinks, { href: '/admin/add-product', label: 'common.admin' }];
    }
    return mobileNavLinks;
  }, [isAdmin, mobileNavLinks]);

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
  
  useEffect(() => {
    // Prevent body scroll when mobile menu is open
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);
  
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
  
  // Mobile menu classes
  const mobileMenuClass = `${styles.mobileMenu} ${theme === 'dark' ? styles.dark : ''} ${mobileMenuOpen ? styles.open : ''}`;
  const menuIconClass = `${styles.menuIcon} ${theme === 'dark' ? styles.dark : ''}`;
  const overlayClass = `${styles.overlay} ${mobileMenuOpen ? styles.visible : ''}`;

  return (
    <header className={headerClasses}>
      <div className={containerClass}>
        <div className={styles.logoContainer}>
          <AccessibleLink 
            href="/" 
            onClick={handleNavLinkClick}
            ariaLabel={t('common.homePage')}
          >
            <ThemeAwareImage 
              lightSrc="/logos/logo-light.png"
              darkSrc="/logos/logo-dark.png"
              alt={t('common.logoAlt')}
              width={150}
              height={40}
              className={styles.logo}
              priority={true}
            />
          </AccessibleLink>
        </div>

        {/* Hamburger menu icon for mobile/tablet */}
        <div className={styles.menuIconContainer}>
          <button 
            className={styles.menuButton}
            aria-label={mobileMenuOpen ? t('common.close') : t('common.menu')}
            onClick={toggleMobileMenu}
          >
            {mobileMenuOpen ? (
              <CloseIcon className={menuIconClass} />
            ) : (
              <MenuIcon className={menuIconClass} />
            )}
          </button>
        </div>

        {/* Desktop navigation */}
        <div className={styles.navContainer}>
          <nav className={`${styles.navigation} ${styles.desktopNav}`}>
            {fullDesktopNavLinks.map((link, index) => (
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

          <form onSubmit={handleSearchSubmit} className={`${styles.searchForm} ${styles.desktopSearch}`}>
            <div className={styles.searchContainer} ref={searchContainerRef}>
              <label htmlFor="desktop-search" className="sr-only">
                {t('common.search')}
              </label>
              <input
                id="desktop-search"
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
                            className={styles.suggestionImage}
                            width={40}
                            height={40}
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
                          className={styles.suggestionImagePlaceholder}
                          style={{ display: suggestion.image ? 'none' : 'flex' }}
                        >
                          {suggestion.name.charAt(0)}
                        </div>
                        <div className={styles.suggestionContent}>
                          <div className={`${styles.suggestionTitle} ${theme === 'dark' ? styles.dark : ''}`}>
                            {suggestion.name}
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

          {/* <div className={`${styles.iconContainer} ${styles.desktopIcons}`}>
            <MemoizedThemeSwitcher />
            <span className={iconSpacerClass} />
            <MemoizedLanguageSwitcher />
          </div> */}
        </div>
        
        {/* Mobile menu overlay */}
        <div className={overlayClass} onClick={() => setMobileMenuOpen(false)}></div>

        {/* Mobile menu */}
        <div className={mobileMenuClass} ref={mobileMenuRef}>
          <nav className={styles.mobileNavigation} aria-label="Main navigation">
            {fullMobileNavLinks.map((link) => (
              <AccessibleLink
                key={link.href}
                href={link.href}
                className={`${styles.mobileNavLink} ${
                  pathname === link.href 
                    ? `${styles.mobileNavLinkActive} ${theme === 'dark' ? styles.dark : ''}` 
                    : `${styles.mobileNavLinkNormal} ${theme === 'dark' ? styles.dark : ''}`
                }`}
                onClick={handleNavLinkClick}
                aria-current={pathname === link.href ? 'page' : undefined}
                ariaLabel={t(link.label)}
              >
                {t(link.label)}
              </AccessibleLink>
            ))}
          </nav>
          
          <form onSubmit={handleSearchSubmit} className={styles.mobileSearchForm}>
            <div className={styles.searchContainer}>
              <label htmlFor="mobile-search" className="sr-only">
                {t('common.search')}
              </label>
              <input
                id="mobile-search"
                type="text"
                placeholder={t('common.search')}
                value={searchQuery}
                onChange={handleSearchChange}
                className={searchInputClass}
              />
              <button
                type="submit"
                className={searchButtonClass}
                aria-label={t('common.search')}
              >
                <SearchIcon className={`${styles.searchIcon} ${theme === 'dark' ? styles.dark : ''}`} />
              </button>
            </div>
          </form>
          
          {/* <div className={`${styles.mobileThemeSwitcherContainer} ${theme === 'dark' ? styles.dark : ''}`}>
            <span className={`${styles.mobileSettingLabel} ${theme === 'dark' ? styles.dark : ''}`}>{t('common.theme')}</span>
            <MemoizedThemeSwitcher />
          </div>
           */}
          {/* <div className={`${styles.mobileLanguageSwitcherContainer} ${theme === 'dark' ? styles.dark : ''}`}>
            <span className={`${styles.mobileSettingLabel} ${theme === 'dark' ? styles.dark : ''}`}>{t('common.language')}</span>
            <MemoizedLanguageSwitcher />
          </div> */}
          
          {/* We'll keep this div for backward compatibility but it's now hidden */}
          {/* <div className={styles.mobileIconsContainer} style={{ display: 'none' }}>
            <MemoizedThemeSwitcher />
            <span className={iconSpacerClass} />
            <MemoizedLanguageSwitcher />
          </div> */}
        </div>
      </div>
    </header>
  );
}

// Export memoized component to prevent unnecessary re-renders
export default memo(Header);