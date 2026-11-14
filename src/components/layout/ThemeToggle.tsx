'use client';

import { useTranslation } from 'react-i18next';
import { useTheme } from '@/components/ThemeProvider';
import { trackThemeChange } from '@/lib/analytics';
import styles from './Header.module.css';

export default function ThemeToggle() {
  const { t } = useTranslation('common');
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? t('common.store.switchToLight') : t('common.store.switchToDark');

  return (
    <button
      type="button"
      className={styles.iconButton}
      onClick={() => {
        toggleTheme();
        trackThemeChange(isDark ? 'light' : 'dark');
      }}
      aria-label={label}
      title={label}
    >
      {/* Both icons render; CSS shows the right one based on [data-theme] so there is no hydration flash. */}
      <svg className={styles.sun} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
      </svg>
      <svg className={styles.moon} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
    </button>
  );
}
