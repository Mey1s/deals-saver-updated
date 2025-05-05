'use client';

import Link from 'next/link';
import { useTheme } from './ThemeProvider';
import { useEffect } from 'react';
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
  
  // Ensure theme attribute is set
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  
  return (
    <section className={styles.ctaSection} data-theme={theme}>
      <h2 className={styles.ctaTitle}>
        {titleText}
      </h2>
      <p className={styles.ctaDescription}>
        {descriptionText}
      </p>
      <Link
        href="/products"
        className={styles.ctaLink}
      >
        {buttonText}
      </Link>
    </section>
  );
} 