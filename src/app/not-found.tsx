'use client';

import Link from 'next/link';
import './not-found.css';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/components/ThemeProvider';
import { useEffect, useState } from 'react';

export default function NotFound() {
  const { t } = useTranslation('notFound');
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  // Set theme attribute on document and handle mounting
  useEffect(() => {
    setMounted(true);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);

  // Return simple fallback during server rendering to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className="not-found-container">
        <h1 className="not-found-title">404</h1>
        <h2 className="not-found-subtitle">Page Not Found</h2>
        <p className="not-found-message">The page you are looking for doesn't exist or has been moved.</p>
        <Link href="/" className="home-link">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="not-found-container" data-theme={theme}>
      <h1 className="not-found-title">{t('common.notFoundPage.title')}</h1>
      <h2 className="not-found-subtitle">
        {t('common.notFoundPage.subtitle')}
      </h2>
      <p className="not-found-message">
        {t('common.notFoundPage.message')}
      </p>
      <Link
        href="/"
        className="home-link"
      >
        {t('common.notFoundPage.backToHome')}
      </Link>
    </div>
  );
} 