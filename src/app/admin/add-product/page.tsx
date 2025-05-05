'use client';

import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import AmazonProductForm from '@/components/AmazonProductForm';
import styles from './add-product.module.css';

export default function AddProductPage() {
  const { t } = useTranslation('common');
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  // Set mounted state after component mounts to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
    
    // Set theme attribute on document
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  
  // Prevent hydration mismatch by rendering only after mount
  if (!mounted) {
    return null;
  }
  
  return (
    <div 
      className={styles.container}
      data-theme={theme}
    >
      <h1 className={styles.title}>
        {t('form.addAmazonProduct')}
      </h1>
      
      <div 
        className={styles.formContainer}
        data-theme={theme}
      >
        <AmazonProductForm />
      </div>
      
      <div 
        className={styles.instructionsContainer}
        data-theme={theme}
      >
        <h2 className={styles.instructionsTitle}>
          {t('form.siteStripeInstructions')}
        </h2>
        
        <div 
          className={styles.instructionsContent}
          data-theme={theme}
        >
          <p className={styles.paragraph}>
            {t('form.siteStripeIntro')}
          </p>
          
          <ol className={styles.stepsList}>
            <li>
              <strong className={styles.stepTitle}>
                {t('form.step1Title')}
              </strong>{' '}
              <span className={styles.stepDescription}>
                {t('form.step1Description')}
              </span>
            </li>
            <li>
              <strong className={styles.stepTitle}>
                {t('form.step2Title')}
              </strong>{' '}
              <span className={styles.stepDescription}>
                {t('form.step2Description')}
              </span>
            </li>
            <li>
              <strong className={styles.stepTitle}>
                {t('form.step3Title')}
              </strong>{' '}
              <span className={styles.stepDescription}>
                {t('form.step3Description')}
              </span>
            </li>
            <li>
              <strong className={styles.stepTitle}>
                {t('form.step4Title')}
              </strong>{' '}
              <span className={styles.stepDescription}>
                {t('form.step4Description')}
              </span>
            </li>
            <li>
              <strong className={styles.stepTitle}>
                {t('form.step5Title')}
              </strong>{' '}
              <span className={styles.stepDescription}>
                {t('form.step5Description')}
              </span>
            </li>
            <li>
              <strong className={styles.stepTitle}>
                {t('form.step6Title')}
              </strong>{' '}
              <span className={styles.stepDescription}>
                {t('form.step6Description')}
              </span>
            </li>
          </ol>
          
          <div className={styles.noteBox}>
            <p className={styles.noteText}>
              <strong className={styles.noteLabel}>
                {t('form.noteLabel')}
              </strong> {t('form.siteStripeNote')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 