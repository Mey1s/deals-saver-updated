'use client';

import { useTranslation } from 'react-i18next';
import { useState, useEffect, useMemo } from 'react';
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
    const updateDocumentStyles = () => {
      document.documentElement.setAttribute('data-theme', theme);
    };
    
    updateDocumentStyles();
    
    return () => {
      // No cleanup needed for document attribute
    };
  }, [theme]);
  
  // Apply theme classes conditionally - but calculate this outside of hooks
  const isDark = theme === 'dark';
  
  // All useMemo hooks need to be called on every render, so we'll define them all here
  const containerClass = useMemo(() => {
    return `${styles.container} ${isDark ? styles.darkContainer : styles.lightContainer}`;
  }, [isDark]);
  
  const titleClass = useMemo(() => {
    return `${styles.title} ${isDark ? styles.darkTitle : styles.lightTitle}`;
  }, [isDark]);
  
  const formContainerClass = useMemo(() => {
    return `${styles.formContainer} ${isDark ? styles.darkFormContainer : styles.lightFormContainer}`;
  }, [isDark]);
  
  const instructionsContainerClass = useMemo(() => {
    return `${styles.instructionsContainer} ${isDark ? styles.darkInstructionsContainer : styles.lightInstructionsContainer}`;
  }, [isDark]);
  
  const instructionsTitleClass = useMemo(() => {
    return `${styles.instructionsTitle} ${isDark ? styles.darkInstructionsTitle : styles.lightInstructionsTitle}`;
  }, [isDark]);
  
  const instructionsContentClass = useMemo(() => {
    return `${styles.instructionsContent} ${isDark ? styles.darkInstructionsContent : styles.lightInstructionsContent}`;
  }, [isDark]);
  
  const listItemClass = useMemo(() => {
    return isDark ? styles.darkListItem : styles.lightListItem;
  }, [isDark]);
  
  const stepTitleClass = useMemo(() => {
    return `${styles.stepTitle} ${isDark ? styles.darkStepTitle : styles.lightStepTitle}`;
  }, [isDark]);
  
  const stepDescriptionClass = useMemo(() => {
    return `${styles.stepDescription} ${isDark ? styles.darkStepDescription : styles.lightStepDescription}`;
  }, [isDark]);
  
  const noteBoxClass = useMemo(() => {
    return `${styles.noteBox} ${isDark ? styles.darkNoteBox : ''}`;
  }, [isDark]);
  
  const noteTextClass = useMemo(() => {
    return `${styles.noteText} ${isDark ? styles.darkNoteText : styles.lightNoteText}`;
  }, [isDark]);
  
  const noteLabelClass = useMemo(() => {
    return `${styles.noteLabel} ${isDark ? styles.darkNoteLabel : ''}`;
  }, [isDark]);
  
  // Theme-specific inline styles
  const containerStyle = {
    backgroundColor: isDark ? '#111827' : '#f7fafc',
    color: isDark ? '#f8fafc' : '#1a202c'
  };
  
  const formContainerStyle = {
    backgroundColor: isDark ? '#1f2937' : '#ffffff',
    color: isDark ? '#f8fafc' : '#1a202c'
  };
  
  const instructionsContainerStyle = {
    backgroundColor: isDark ? '#1f2937' : '#ffffff',
    color: isDark ? '#f8fafc' : '#1a202c'
  };
  
  // Prevent hydration mismatch by rendering only after mount
  if (!mounted) {
    return null;
  }
  
  return (
    <div 
      className={containerClass} 
      style={containerStyle}
      data-theme={theme}
    >
      <h1 
        className={titleClass}
        style={{ color: isDark ? '#f8fafc' : '#1a202c' }}
      >
        {t('form.addAmazonProduct')}
      </h1>
      
      <div 
        className={formContainerClass}
        style={formContainerStyle}
        data-theme={theme}
      >
        <AmazonProductForm />
      </div>
      
      <div 
        className={instructionsContainerClass}
        style={instructionsContainerStyle}
        data-theme={theme}
      >
        <h2 
          className={instructionsTitleClass}
          style={{ color: isDark ? '#f8fafc' : '#1a202c' }}
        >
          {t('form.siteStripeInstructions')}
        </h2>
        
        <div 
          className={instructionsContentClass}
          style={{ color: isDark ? '#e2e8f0' : '#2d3748' }}
          data-theme={theme}
        >
          <p 
            className={styles.paragraph}
            style={{ color: isDark ? '#e2e8f0' : '#4a5568' }}
          >
            {t('form.siteStripeIntro')}
          </p>
          
          <ol className={styles.stepsList}>
            <li 
              className={listItemClass}
              style={{ color: isDark ? '#e2e8f0' : '#2d3748' }}
            >
              <strong 
                className={stepTitleClass}
                style={{ color: isDark ? '#f8fafc' : '#1a202c' }}
              >
                {t('form.step1Title')}
              </strong>{' '}
              <span 
                className={stepDescriptionClass}
                style={{ color: isDark ? '#cbd5e0' : '#4a5568' }}
              >
                {t('form.step1Description')}
              </span>
            </li>
            <li 
              className={listItemClass}
              style={{ color: isDark ? '#e2e8f0' : '#2d3748' }}
            >
              <strong 
                className={stepTitleClass}
                style={{ color: isDark ? '#f8fafc' : '#1a202c' }}
              >
                {t('form.step2Title')}
              </strong>{' '}
              <span 
                className={stepDescriptionClass}
                style={{ color: isDark ? '#cbd5e0' : '#4a5568' }}
              >
                {t('form.step2Description')}
              </span>
            </li>
            <li 
              className={listItemClass}
              style={{ color: isDark ? '#e2e8f0' : '#2d3748' }}
            >
              <strong 
                className={stepTitleClass}
                style={{ color: isDark ? '#f8fafc' : '#1a202c' }}
              >
                {t('form.step3Title')}
              </strong>{' '}
              <span 
                className={stepDescriptionClass}
                style={{ color: isDark ? '#cbd5e0' : '#4a5568' }}
              >
                {t('form.step3Description')}
              </span>
            </li>
            <li 
              className={listItemClass}
              style={{ color: isDark ? '#e2e8f0' : '#2d3748' }}
            >
              <strong 
                className={stepTitleClass}
                style={{ color: isDark ? '#f8fafc' : '#1a202c' }}
              >
                {t('form.step4Title')}
              </strong>{' '}
              <span 
                className={stepDescriptionClass}
                style={{ color: isDark ? '#cbd5e0' : '#4a5568' }}
              >
                {t('form.step4Description')}
              </span>
            </li>
            <li 
              className={listItemClass}
              style={{ color: isDark ? '#e2e8f0' : '#2d3748' }}
            >
              <strong 
                className={stepTitleClass}
                style={{ color: isDark ? '#f8fafc' : '#1a202c' }}
              >
                {t('form.step5Title')}
              </strong>{' '}
              <span 
                className={stepDescriptionClass}
                style={{ color: isDark ? '#cbd5e0' : '#4a5568' }}
              >
                {t('form.step5Description')}
              </span>
            </li>
            <li 
              className={listItemClass}
              style={{ color: isDark ? '#e2e8f0' : '#2d3748' }}
            >
              <strong 
                className={stepTitleClass}
                style={{ color: isDark ? '#f8fafc' : '#1a202c' }}
              >
                {t('form.step6Title')}
              </strong>{' '}
              <span 
                className={stepDescriptionClass}
                style={{ color: isDark ? '#cbd5e0' : '#4a5568' }}
              >
                {t('form.step6Description')}
              </span>
            </li>
          </ol>
          
          <div 
            className={noteBoxClass}
            style={{ 
              backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)'
            }}
          >
            <p 
              className={noteTextClass}
              style={{ color: isDark ? '#e2e8f0' : '#2c5282' }}
            >
              <strong 
                className={noteLabelClass}
                style={{ color: isDark ? '#60a5fa' : '#3b82f6' }}
              >
                {t('form.noteLabel')}
              </strong> {t('form.siteStripeNote')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 