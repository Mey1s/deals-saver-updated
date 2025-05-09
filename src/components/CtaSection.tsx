'use client';

import Link from 'next/link';
import { useTheme } from './ThemeProvider';
import { useEffect, useState, FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation('common');
  
  const [email, setEmail] = useState('');
  const [hasConfirmedTerms, setHasConfirmedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [responseMessage, setResponseMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  
  // Ensure theme attribute is set
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!email) {
      setResponseMessage({
        text: t('common.newsletter.emailRequired'),
        type: 'error'
      });
      return;
    }
    
    if (!hasConfirmedTerms) {
      setResponseMessage({
        text: t('common.newsletter.termsRequired'),
        type: 'error'
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      setResponseMessage(null);
      
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          hasConfirmedTerms,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setResponseMessage({
          text: t('common.newsletter.success'),
          type: 'success'
        });
        setEmail('');
        setHasConfirmedTerms(false);
      } else {
        setResponseMessage({
          text: data.message || t('common.newsletter.error'),
          type: 'error'
        });
      }
    } catch (error) {
      setResponseMessage({
        text: t('common.newsletter.error'),
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <section className={styles.ctaSection} data-theme={theme}>
      <h2 className={styles.ctaTitle}>
        {titleText}
      </h2>
      <p className={styles.ctaDescription}>
        {descriptionText}
      </p>
{/* 
      <form className={styles.newsletterForm} onSubmit={handleSubmit}>
        <div className={styles.inputContainer}>
          <input
            type="email"
            className={styles.emailInput}
            placeholder={t('common.newsletter.emailPlaceholder')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
          />
          <button 
            type="submit" 
            className={styles.submitButton}
            disabled={isSubmitting}
          >
            {t('common.newsletter.addMe')}
          </button>
        </div>
        
        <div className={styles.termsContainer}>
          <input
            type="checkbox"
            id="termsCheckbox"
            className={styles.checkbox}
            checked={hasConfirmedTerms}
            onChange={(e) => setHasConfirmedTerms(e.target.checked)}
            disabled={isSubmitting}
          />
          <label htmlFor="termsCheckbox" className={styles.termsText}>
            {t('common.newsletter.termsAndConditions')}
            <Link href="/terms" className={styles.termsLink}>
              {t('common.newsletter.termsLink')}
            </Link>
          </label>
        </div>
        
        {responseMessage && (
          <p className={`${styles.responseMessage} ${
            responseMessage.type === 'success' ? styles.successMessage : styles.errorMessage
          }`}>
            {responseMessage.text}
          </p>
        )}
      </form>
       */}
      <Link
        href="/products"
        className={styles.ctaLink}
      >
        {buttonText}
      </Link>
    </section>
  );
} 