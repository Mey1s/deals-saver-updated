'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import styles from './not-found.module.css';

export default function NotFound() {
  const { t } = useTranslation('notFound');

  return (
    <div className={styles.wrap}>
      <div className={styles.tag} aria-hidden="true">
        <span className={styles.hole} />
        <span className={styles.code}>{t('common.notFoundPage.title')}</span>
        <span className={styles.sold}>Sold out</span>
      </div>
      <h1 className={styles.title}>{t('common.notFoundPage.subtitle')}</h1>
      <p className={styles.message}>{t('common.notFoundPage.message')}</p>
      <div className={styles.actions}>
        <Link href="/products" className="btn btn-primary">
          Browse today’s deals
        </Link>
        <Link href="/" className="btn btn-ghost">
          {t('common.notFoundPage.backToHome')}
        </Link>
      </div>
    </div>
  );
}
