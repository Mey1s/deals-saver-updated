'use client';

import Link from 'next/link';
import { useTheme } from './ThemeProvider';
import styles from '@/app/page.module.css';

interface CtaSectionProps {
  titleText: string;
  descriptionText: string;
  buttonText: string;
}

export default function CtaSection({ 
  titleText, 
  descriptionText, 
  buttonText 
}: CtaSectionProps) {
  const { theme } = useTheme();
  
  return (
    <section className={styles.ctaSection}>
      <h2 className={styles.ctaTitle}>
        {titleText}
      </h2>
      <p className={styles.ctaDescription}>
        {descriptionText}
      </p>
      <Link
        href="/products"
        className={`${styles.ctaLink} ${theme === 'dark' ? styles.darkModeLink : styles.lightModeLink}`}
      >
        {buttonText}
      </Link>
    </section>
  );
} 