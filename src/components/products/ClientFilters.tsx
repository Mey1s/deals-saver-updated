'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useTheme } from '../ThemeProvider';
import { CATEGORY_NAMES } from '@/constants/categories';
import styles from './ClientFilters.module.css';
import { trackFilterSelect, trackEvent } from '@/lib/analytics';

interface ClientFiltersProps {
  category?: string;
  minDiscount?: string;
  search?: string;
  sortBy?: string;
  categories?: string[]; // Made optional since we'll use CATEGORY_NAMES as default
}

interface IconProps {
  className?: string;
}

interface CollapseIconProps extends IconProps {
  collapsed?: boolean;
  onClick?: () => void;
}

// Collapse icon component
function ChevronDownIcon({ className, collapsed = false, onClick }: CollapseIconProps) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 20 20" 
      fill="currentColor" 
      className={`${className} ${collapsed ? styles.collapsed : ''}`}
      onClick={onClick}
    >
      <path 
        fillRule="evenodd" 
        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" 
        clipRule="evenodd" 
      />
    </svg>
  );
}

// Close icon component
function CloseIcon({ className }: IconProps) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 20 20" 
      fill="currentColor" 
      className={className}
    >
      <path 
        fillRule="evenodd" 
        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" 
        clipRule="evenodd" 
      />
    </svg>
  );
}

// Filter icon component
function FilterIcon({ className }: IconProps) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 20 20" 
      fill="currentColor" 
      className={className}
      width="20"
      height="20"
    >
      <path 
        fillRule="evenodd" 
        d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" 
        clipRule="evenodd" 
      />
    </svg>
  );
}

interface CollapsedSections {
  categories: boolean;
  discount: boolean;
  sort: boolean;
  [key: string]: boolean; // Add index signature
}

export function ClientFilters({ 
  category: initialCategory, 
  minDiscount: initialDiscount, 
  search, 
  sortBy: initialSortBy,
  categories = CATEGORY_NAMES // Default to our constant if not provided
}: ClientFiltersProps) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<CollapsedSections>({
    categories: false,
    discount: false,
    sort: false
  });

  const decodeHtmlEntities = (input?: string) => {
    if (!input) return '';
    return input
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&#x2F;/g, '/');
  };

  // Toggle collapsed state for a section
  const toggleSection = (section: string) => {
    setCollapsedSections(prev => {
      const nextState = { ...prev, [section]: !prev[section] };
      try {
        trackEvent('filter_section_toggle', { section, collapsed: nextState[section] });
      } catch {}
      return nextState;
    });
  };
  
  useEffect(() => {
    setMounted(true);

    // Add scroll lock when mobile filters are open
    if (mobileFiltersOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileFiltersOpen]);
  
  if (!mounted) {
    return <div className={styles.sidebar}></div>;
  }
  
  // Apply theme classes to elements
  const filterContainerClass = `${styles.filterContainer} ${theme === 'dark' ? styles.dark : ''}`;
  const filterHeadingClass = `${styles.filterHeading} ${theme === 'dark' ? styles.dark : ''}`;
  const filterLabelClass = `${styles.filterLabel} ${theme === 'dark' ? styles.dark : ''}`;
  const mobileSidebarClass = `${styles.mobileSidebar} ${mobileFiltersOpen ? styles.open : ''}`;
  const mobileSidebarContentClass = `${styles.mobileSidebarContent} ${theme === 'dark' ? styles.dark : ''}`;
  const mobileSidebarHeaderClass = `${styles.mobileSidebarHeader} ${theme === 'dark' ? styles.dark : ''}`;
  const mobileSidebarTitleClass = `${styles.mobileSidebarTitle} ${theme === 'dark' ? styles.dark : ''}`;
  const closeButtonClass = `${styles.closeButton} ${theme === 'dark' ? styles.dark : ''}`;
  
  // Create Filter Sections
  const createFilterSection = (title: string, sectionKey: string, content: React.ReactNode) => (
    <div className={filterContainerClass}>
      <h2 className={filterHeadingClass}>
        {t(title)}
        <ChevronDownIcon 
          className={`${styles.collapseIcon} ${theme === 'dark' ? styles.dark : ''} ${collapsedSections[sectionKey] ? styles.collapsed : ''}`} 
          collapsed={collapsedSections[sectionKey]} 
          onClick={() => toggleSection(sectionKey)} 
        />
      </h2>
      {!collapsedSections[sectionKey] && content}
    </div>
  );

  // Categories section content
  const categoriesContent = (
    <ul className={styles.filterList}>
      <li>
        <Link 
          href="/products" 
          className={filterLabelClass}
          style={{ 
            fontWeight: !initialCategory ? '600' : 'normal',
            color: !initialCategory ? (theme === 'dark' ? '#60a5fa' : '#3b82f6') : ''
          }}
          onClick={() => {
            setMobileFiltersOpen(false);
            trackFilterSelect('category', 'all');
          }}
          aria-label={`Filter by ${t('common.allCategories')}`}
        >
          {t('common.allCategories')}
        </Link>
      </li>
      {categories.map((cat) => (
        <li key={cat}>
          <Link 
            href={`/products?category=${encodeURIComponent(cat)}`}
            className={filterLabelClass}
            style={{ 
              fontWeight: initialCategory === cat ? '600' : 'normal',
              color: initialCategory === cat ? (theme === 'dark' ? '#60a5fa' : '#3b82f6') : ''
            }}
            onClick={() => {
              setMobileFiltersOpen(false);
              trackFilterSelect('category', cat);
            }}
            aria-label={`Filter by category: ${decodeHtmlEntities(t(`common.${cat.toLowerCase()}`, cat))}`}
          >
            {decodeHtmlEntities(t(`common.${cat.toLowerCase()}`, cat))}
          </Link>
        </li>
      ))}
    </ul>
  );

  // Discount filter content
  const discountContent = (
    <ul className={styles.filterList}>
      {[0, 10, 20, 30, 50].map((discount) => (
        <li key={discount} className={styles.filterItem}>
          <Link 
            href={`/products?${getDiscountQueryString(discount, initialCategory, initialSortBy)}`}
            className={filterLabelClass}
            style={{ 
              fontWeight: initialDiscount === discount.toString() ? '600' : 'normal',
              color: initialDiscount === discount.toString() ? (theme === 'dark' ? '#60a5fa' : '#3b82f6') : ''
            }}
            onClick={() => {
              setMobileFiltersOpen(false);
              trackFilterSelect('discount', discount.toString());
            }}
            aria-label={`Filter by discount: ${discount > 0 ? `${discount}% or more` : t('common.any')}`}
          >
            {discount > 0 ? `${discount}%+` : t('common.any')}
          </Link>
        </li>
      ))}
    </ul>
  );

  // Sort options content
  const sortContent = (
    <ul className={styles.filterList}>
      {[
        { value: 'newest', label: t('common.newest') },
        { value: 'price-asc', label: t('common.priceLowToHigh') },
        { value: 'price-desc', label: t('common.priceHighToLow') },
        { value: 'discount-desc', label: t('common.biggestDiscount') }
      ].map((sort) => (
        <li key={sort.value} className={styles.filterItem}>
          <Link 
            href={`/products?${getSortQueryString(sort.value, initialCategory, initialDiscount)}`}
            className={filterLabelClass}
            style={{ 
              fontWeight: initialSortBy === sort.value ? '600' : 'normal',
              color: initialSortBy === sort.value ? (theme === 'dark' ? '#60a5fa' : '#3b82f6') : ''
            }}
            onClick={() => {
              setMobileFiltersOpen(false);
              trackFilterSelect('sort', sort.value);
            }}
            aria-label={`Sort by: ${sort.label}`}
          >
            {sort.label}
          </Link>
        </li>
      ))}
    </ul>
  );
  
  return (
    <>
      {/* Mobile filters toggle button (shown only on smaller screens via CSS) */}
      <div 
        className={`${styles.filtersToggle} ${theme === 'dark' ? styles.dark : ''}`}
        onClick={() => {
          setMobileFiltersOpen(true);
          trackEvent('filters_open', { source: 'mobile' });
        }}
        aria-label={t('common.filter')}
        role="button"
        tabIndex={0}
      >
        <div className={`${styles.filtersToggleText} ${theme === 'dark' ? styles.dark : ''}`}>
          <FilterIcon className={`${styles.filtersToggleIcon} ${theme === 'dark' ? styles.dark : ''}`} />
          <span>{t('common.filter')}</span>
        </div>
        <ChevronDownIcon className={`${styles.filtersToggleIcon} ${theme === 'dark' ? styles.dark : ''}`} />
      </div>

      {/* Desktop sidebar */}
      <aside className={styles.sidebar}>
        {createFilterSection('common.categories', 'categories', categoriesContent)}
        {createFilterSection('common.minDiscount', 'discount', discountContent)}
        {createFilterSection('common.sort', 'sort', sortContent)}
      </aside>

      {/* Mobile sidebar overlay */}
      <div className={mobileSidebarClass}>
        <div className={mobileSidebarContentClass}>
          <div className={mobileSidebarHeaderClass}>
            <h2 className={mobileSidebarTitleClass}>{t('common.filter')}</h2>
            <button 
              className={closeButtonClass}
              onClick={() => {
                setMobileFiltersOpen(false);
                trackEvent('filters_close', { source: 'mobile' });
              }}
              aria-label={t('common.closeFilters')}
            >
              <CloseIcon className={`${styles.closeIcon} ${theme === 'dark' ? styles.dark : ''}`} />
            </button>
          </div>
          
          {createFilterSection('common.categories', 'categories', categoriesContent)}
          {createFilterSection('common.minDiscount', 'discount', discountContent)}
          {createFilterSection('common.sort', 'sort', sortContent)}
        </div>
      </div>
    </>
  );
}

// Helper function to build query string for discount filters
function getDiscountQueryString(discount: number, category?: string, sortBy?: string): string {
  const params = new URLSearchParams();
  
  if (discount > 0) {
    params.set('minDiscount', discount.toString());
  }
  
  if (category) {
    params.set('category', category);
  }
  
  if (sortBy) {
    params.set('sortBy', sortBy);
  }
  
  return params.toString();
}

// Helper function to build query string for sort options
function getSortQueryString(sortValue: string, category?: string, minDiscount?: string): string {
  const params = new URLSearchParams();
  
  params.set('sortBy', sortValue);
  
  if (category) {
    params.set('category', category);
  }
  
  if (minDiscount) {
    params.set('minDiscount', minDiscount);
  }
  
  return params.toString();
} 