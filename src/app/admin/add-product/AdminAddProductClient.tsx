'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/components/ThemeProvider';
import AmazonProductForm from '@/components/AmazonProductForm';
import styles from './AdminAddProduct.module.css';

interface AdminAddProductClientProps {
  adminEmail: string;
}

export default function AdminAddProductClient({ adminEmail }: AdminAddProductClientProps) {
  const { t } = useTranslation('common');
  const { theme } = useTheme();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // Debug logging for unsaved changes state
  useEffect(() => {
    console.log('hasUnsavedChanges state changed to:', hasUnsavedChanges);
  }, [hasUnsavedChanges]);
  const [userInfo, setUserInfo] = useState<{
    isAuthenticated: boolean;
    isAdmin: boolean;
    email?: string;
    role?: string;
  } | null>(null);

  // Handle beforeunload event to warn about unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = t('common.unsavedChangesWarning') || 'Are you sure you want to exit? You have unsaved changes.';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges, t]);

  useEffect(() => {
    // Verify admin session on client side
    const checkAdminStatus = async () => {
      try {
        const response = await fetch('/api/auth/session');
        const data = await response.json();
        setUserInfo(data);
        
        if (!data.isAuthenticated || !data.isAdmin) {
          if (hasUnsavedChanges) {
            const confirmLeave = window.confirm(
              t('common.unsavedChangesWarning') || 'Are you sure you want to exit? You have unsaved changes.'
            );
            if (!confirmLeave) {
              return;
            }
          }
          router.push('/login?redirect=/admin/add-product');
          return;
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
        if (hasUnsavedChanges) {
          const confirmLeave = window.confirm(
            t('common.unsavedChangesWarning') || 'Are you sure you want to exit? You have unsaved changes.'
          );
          if (!confirmLeave) {
            return;
          }
        }
        router.push('/login?redirect=/admin/add-product');
        return;
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminStatus();
  }, [router, hasUnsavedChanges, t]);

  const handleLogout = async () => {
    if (hasUnsavedChanges) {
      const confirmLeave = window.confirm(
        t('common.unsavedChangesWarning') || 'Are you sure you want to exit? You have unsaved changes.'
      );
      if (!confirmLeave) {
        return;
      }
    }
    
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleNavigation = (url: string) => {
    console.log('Navigation attempted, hasUnsavedChanges:', hasUnsavedChanges);
    if (hasUnsavedChanges) {
      const confirmLeave = window.confirm(
        t('common.unsavedChangesWarning') || 'Are you sure you want to exit? You have unsaved changes.'
      );
      if (!confirmLeave) {
        console.log('User cancelled navigation');
        return;
      }
    }
    console.log('Navigating to:', url);
    router.push(url);
  };

  // Callback functions to pass to the form component
  const handleFormChange = () => {
    console.log('Form changed - setting hasUnsavedChanges to true');
    setHasUnsavedChanges(true);
  };

  const handleFormSubmitSuccess = () => {
    console.log('Form submitted successfully - clearing hasUnsavedChanges');
    setHasUnsavedChanges(false);
  };

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner} />
        <p>{t('common.loading') || 'Loading...'}</p>
      </div>
    );
  }

  if (!userInfo?.isAuthenticated || !userInfo?.isAdmin) {
    return (
      <div className={styles.unauthorizedContainer}>
        <h1>{t('common.unauthorized') || 'Unauthorized'}</h1>
        <p>{t('common.adminAccessRequired') || 'Admin access required'}</p>
      </div>
    );
  }

  const isDark = theme === 'dark';

  return (
    <div className={`${styles.adminContainer} ${isDark ? styles.dark : styles.light}`}>
      <header className={styles.adminHeader}>
        <div className={styles.adminHeaderContent}>
          <div className={styles.adminInfo}>
            <h1 className={styles.adminTitle}>
              {t('common.adminPanel') || 'Admin Panel'}
            </h1>
            <p className={styles.adminSubtitle}>
              {t('common.addProduct') || 'Add Product'}
            </p>
          </div>
          
          <div className={styles.adminActions}>
            <div className={styles.userInfo}>
              <span className={styles.userEmail}>{adminEmail}</span>
              <span className={styles.userRole}>
                {t('common.admin') || 'Admin'}
              </span>
            </div>
            
            <nav className={styles.adminNav}>
              <button 
                onClick={() => handleNavigation('/admin/debug')}
                className={styles.navLink}
              >
                {t('common.debug') || 'Debug'}
              </button>
              <button 
                onClick={() => handleNavigation('/products')}
                className={styles.navLink}
              >
                {t('common.viewProducts') || 'View Products'}
              </button>
              <button 
                onClick={() => handleNavigation('/')}
                className={styles.navLink}
              >
                {t('common.home') || 'Home'}
              </button>
              <button 
                onClick={handleLogout}
                className={styles.logoutButton}
              >
                {t('common.logout') || 'Logout'}
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className={styles.adminMain}>
        {/* Debug indicator */}
        <div style={{ 
          background: hasUnsavedChanges ? '#ef4444' : '#10b981', 
          color: 'white', 
          padding: '0.5rem', 
          marginBottom: '1rem',
          borderRadius: '0.375rem',
          fontSize: '0.875rem'
        }}>
          {hasUnsavedChanges ? '⚠️ UNSAVED CHANGES' : '✅ NO UNSAVED CHANGES'}
        </div>
        <div className={styles.formWrapper}>
          <AmazonProductForm 
            onFormChange={handleFormChange}
            onFormSubmitSuccess={handleFormSubmitSuccess}
          />
        </div>
      </main>

      <footer className={styles.adminFooter}>
        <p className={styles.footerText}>
          {t('common.adminFooterText') || 'Admin Dashboard - Manage Products'}
        </p>
      </footer>
    </div>
  );
}
