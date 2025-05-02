'use client';

import Link from 'next/link';
import './not-found.css';
import { useTranslation } from 'react-i18next';
import { useTheme } from 'next-themes';

export default function NotFound() {
  const { t } = useTranslation();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <div className="not-found-container">
      <h1 className="not-found-title">{t('common.notFoundPage.title')}</h1>
      <h2 className={`not-found-subtitle ${isDark ? 'dark' : 'light'}`}>
        {t('common.notFoundPage.subtitle')}
      </h2>
      <p className={`not-found-message ${isDark ? 'dark' : ''}`}>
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