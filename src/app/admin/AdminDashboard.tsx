'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/components/ThemeProvider';
import styles from './AdminDashboard.module.css';

interface AdminDashboardProps {
  adminEmail: string;
}

export default function AdminDashboard({ adminEmail }: AdminDashboardProps) {
  const { t } = useTranslation('common');
  const { theme } = useTheme();
  const router = useRouter();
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
          router.push('/login?redirect=/admin');
          return;
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
        router.push('/login?redirect=/admin');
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

  const isDark = theme === 'dark';

  const dashboardActions = [
    {
      title: t('common.addProduct') || 'Add Product',
      description: 'Add new Amazon products to the database',
      href: '/admin/add-product',
      icon: '📦',
      primary: true
    },
    {
      title: t('common.viewProducts') || 'View Products',
      description: 'Browse and manage existing products',
      href: '/products',
      icon: '📋',
      primary: false
    },
    {
      title: t('common.debug') || 'Debug Info',
      description: 'View system debug information',
      href: '/admin/debug',
      icon: '🔧',
      primary: false
    },
    {
      title: 'Test Page',
      description: 'Test admin functionality',
      href: '/admin/test',
      icon: '🧪',
      primary: false
    }
  ];

  return (
    <div className={`${styles.dashboardContainer} ${isDark ? styles.dark : styles.light}`}>
      <header className={styles.dashboardHeader}>
        <div className={styles.headerContent}>
          <div className={styles.welcomeSection}>
            <h1 className={styles.welcomeTitle}>
              {t('common.adminPanel') || 'Admin Panel'}
            </h1>
            <p className={styles.welcomeSubtitle}>
              Welcome back, {adminEmail}
            </p>
          </div>
          
          <div className={styles.headerActions}>
            <a 
              href="/" 
              className={styles.homeLink}
            >
              {t('common.home') || 'Home'}
            </a>
            <button 
              onClick={handleLogout}
              className={styles.logoutButton}
              aria-label={t('common.logout') || 'Logout'}
            >
              {t('common.logout') || 'Logout'}
            </button>
          </div>
        </div>
      </header>

      <main className={styles.dashboardMain}>
        <div className={styles.actionsGrid}>
          {dashboardActions.map((action, index) => (
            <a
              key={index}
              href={action.href}
              className={`${styles.actionCard} ${action.primary ? styles.primaryCard : styles.secondaryCard}`}
            >
              <div className={styles.actionIcon}>{action.icon}</div>
              <h3 className={styles.actionTitle}>{action.title}</h3>
              <p className={styles.actionDescription}>{action.description}</p>
            </a>
          ))}
        </div>

        <section className={styles.quickStats}>
          <h2 className={styles.statsTitle}>Quick Stats</h2>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>📊</div>
              <div className={styles.statLabel}>System Status</div>
              <div className={styles.statValue}>Operational</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>🛡️</div>
              <div className={styles.statLabel}>Security</div>
              <div className={styles.statValue}>Protected</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>⚡</div>
              <div className={styles.statLabel}>Performance</div>
              <div className={styles.statValue}>Optimized</div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.dashboardFooter}>
        <p className={styles.footerText}>
          {t('common.adminFooterText') || 'Admin Dashboard - Manage Products'}
        </p>
      </footer>
    </div>
  );
}
