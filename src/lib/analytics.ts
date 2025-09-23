'use client';

// Simple GA4 analytics helpers
// Requires NEXT_PUBLIC_GA_MEASUREMENT_ID in your environment

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

function gtag(...args: any[]) {
  if (typeof window === 'undefined') return;
  if (typeof (window as any).gtag !== 'function') return;
  (window as any).gtag(...args);
}

export function isAnalyticsReady(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as any).gtag === 'function' &&
    Boolean(GA_ID)
  );
}

export function trackPageview(url?: string, title?: string) {
  if (!GA_ID) return;
  try {
    const page_location = url || (typeof window !== 'undefined' ? window.location.href : undefined);
    const page_path = typeof window !== 'undefined' ? (window.location.pathname + window.location.search) : undefined;
    const page_title = title || (typeof document !== 'undefined' ? document.title : undefined);

    gtag('event', 'page_view', {
      page_location,
      page_path,
      page_title,
    });
  } catch (e) {
    // no-op
  }
}

export function trackEvent(name: string, params: Record<string, any> = {}) {
  if (!GA_ID) return;
  try {
    gtag('event', name, params);
  } catch (e) {
    // no-op
  }
}

// Convenience helpers for common actions used in this app
export function trackSearch(term: string) {
  trackEvent('search', { search_term: term });
}

export function trackFilterSelect(type: 'category' | 'discount' | 'sort', value: string) {
  trackEvent('filter_select', { filter_type: type, filter_value: value });
}

export function trackMenuToggle(state: 'open' | 'close') {
  trackEvent('menu_toggle', { state });
}

export function trackThemeChange(theme: 'light' | 'dark') {
  trackEvent('theme_change', { theme });
}

export function trackProductClick(asin: string, title?: string, price?: number) {
  trackEvent('select_item', {
    item_id: asin,
    item_name: title,
    price,
    item_list_name: 'product_grid',
  });
}

export function trackAffiliateClick(href: string, context?: Record<string, any>) {
  trackEvent('affiliate_click', { link_url: href, ...context });
}
