'use client';

import { useState, useEffect } from 'react';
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
  const [userInfo, setUserInfo] = useState<{
    isAuthenticated: boolean;
    isAdmin: boolean;
    email?: string;
    role?: string;
  } | null>(null);

  useEffect(() => {
    // Verify admin session on client side
    const checkAdminStatus = async () => {
      try {
        const response = await fetch('/api/auth/session');
        const data = await response.json();
        setUserInfo(data);
        
        if (!data.isAuthenticated || !data.isAdmin) {
          router.push('/login?redirect=/admin/add-product');
          return;
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
        router.push('/login?redirect=/admin/add-product');
        return;
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminStatus();
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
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
              <a 
                href="/admin/debug" 
                className={styles.navLink}
              >
                {t('common.debug') || 'Debug'}
              </a>
              <a 
                href="/products" 
                className={styles.navLink}
              >
                {t('common.viewProducts') || 'View Products'}
              </a>
              <a 
                href="/" 
                className={styles.navLink}
              >
                {t('common.home') || 'Home'}
              </a>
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
        <div className={styles.formWrapper}>
          <AmazonProductForm />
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
