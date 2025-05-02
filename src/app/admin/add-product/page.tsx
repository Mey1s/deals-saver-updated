'use client';

import { useTranslation } from 'react-i18next';
import AmazonProductForm from '@/components/AmazonProductForm';
import styles from './page.module.css';

export default function AddProductPage() {
  const { t } = useTranslation('common');
  
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>
        {t('form.addAmazonProduct')}
      </h1>
      
      <div className={styles.formContainer}>
        <AmazonProductForm />
      </div>
      
      <div className={styles.instructionsContainer}>
        <h2 className={styles.instructionsTitle}>
          {t('form.siteStripeInstructions')}
        </h2>
        
        <div className={styles.instructionsContent}>
          <p className={styles.paragraph}>
            {t('form.siteStripeIntro')}
          </p>
          
          <ol className={styles.stepsList}>
            <li>
              <strong className={styles.stepTitle}>{t('form.step1Title')}</strong>{' '}
              <span className={styles.stepDescription}>{t('form.step1Description')}</span>
            </li>
            <li>
              <strong className={styles.stepTitle}>{t('form.step2Title')}</strong>{' '}
              <span className={styles.stepDescription}>{t('form.step2Description')}</span>
            </li>
            <li>
              <strong className={styles.stepTitle}>{t('form.step3Title')}</strong>{' '}
              <span className={styles.stepDescription}>{t('form.step3Description')}</span>
            </li>
            <li>
              <strong className={styles.stepTitle}>{t('form.step4Title')}</strong>{' '}
              <span className={styles.stepDescription}>{t('form.step4Description')}</span>
            </li>
            <li>
              <strong className={styles.stepTitle}>{t('form.step5Title')}</strong>{' '}
              <span className={styles.stepDescription}>{t('form.step5Description')}</span>
            </li>
            <li>
              <strong className={styles.stepTitle}>{t('form.step6Title')}</strong>{' '}
              <span className={styles.stepDescription}>{t('form.step6Description')}</span>
            </li>
          </ol>
          
          <div className={styles.noteBox}>
            <p className={styles.noteText}>
              <strong className={styles.noteLabel}>{t('form.noteLabel')}</strong> {t('form.siteStripeNote')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 