'use client';

import Link from 'next/link';
import styles from '@/app/page.module.css';
import ThemeAwareImage from './ThemeAwareImage';
import { useTheme } from './ThemeProvider';

type HeroSectionProps = {
  title: string;
  description: string;
  buttonText: string;
};

export default function HeroSection({ title, description, buttonText }: HeroSectionProps) {
  const { theme } = useTheme();

  return (
    <section className={styles.heroSection}>
      <div className={styles.heroContainer}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            {title}
          </h1>
          <p className={styles.heroDescription}>
            {description}
          </p>
          <Link
            href="/products"
            className={`${styles.heroSectionLink} ${theme === 'dark' ? styles.darkModeLink : styles.lightModeLink}`}
          >
            {buttonText}
          </Link>
        </div>
      </div>
      <div className={styles.heroBackground}>
        <div className={styles.heroPattern}>
          <ThemeAwareImage
            lightSrc="/shopping-pattern-light.png"
            darkSrc="/shopping-pattern-dark.png"
            alt="Shopping pattern"
            fill
            className={styles.heroImage}
            priority={false}
          />
        </div>
      </div>
    </section>
  );
} 