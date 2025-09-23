'use client';

import { useEffect, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackPageview } from '@/lib/analytics';

function AnalyticsProviderContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Sync saved consent with GA on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('user-consent');
      if (saved && typeof window !== 'undefined' && (window as any).gtag) {
        const parsed = JSON.parse(saved);
        const prefs = parsed?.preferences;
        if (prefs) {
          (window as any).gtag('consent', 'update', {
            analytics_storage: prefs.analytics ? 'granted' : 'denied',
            ad_storage: prefs.marketing ? 'granted' : 'denied',
            functionality_storage: 'granted',
            personalization_storage: prefs.marketing ? 'granted' : 'denied',
            security_storage: 'granted',
          });
        }
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Report page views on route changes
  useEffect(() => {
    // Delay slightly to ensure document.title is correct
    const id = setTimeout(() => {
      trackPageview();
    }, 0);
    return () => clearTimeout(id);
  }, [pathname, searchParams]);

  return null;
}

export default function AnalyticsProvider() {
  return (
    <Suspense fallback={null}>
      <AnalyticsProviderContent />
    </Suspense>
  );
}
