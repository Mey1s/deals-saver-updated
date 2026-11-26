'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { CATEGORIES } from '@/constants/categories';
import { buildProductsHref } from '@/lib/products/filters';
import { openConsentSettings } from '@/lib/consent';
import Logo from './Logo';
import styles from './Footer.module.css';

const POPULAR_CATEGORIES = ['Electronics', 'Home & Kitchen', 'Toys & Games', 'Beauty & Personal Care', 'Sports & Outdoors'];

export default function Footer() {
  const { t } = useTranslation('common');
  const year = new Date().getFullYear();

  const columns = [
    {
      title: t('common.store.shop'),
      links: [
        { href: '/products', label: t('common.allProducts') },
        { href: '/products?sortBy=discount-desc', label: t('common.biggestDiscount') },
        ...CATEGORIES.filter((c) => POPULAR_CATEGORIES.includes(c.name)).map((c) => ({
          href: buildProductsHref({}, { category: c.name }),
          label: c.name,
        })),
      ],
    },
    {
      title: t('common.store.learn'),
      links: [
        { href: '/guides', label: t('common.store.guides') },
        { href: '/how-it-works', label: t('common.store.howItWorks') },
        { href: '/faq', label: t('common.store.faq') },
      ],
    },
    {
      title: t('common.store.company'),
      links: [
        { href: '/about', label: t('common.about') },
        { href: '/privacy', label: t('common.privacyPolicy') },
        { href: '/terms', label: t('common.termsOfService') },
        { href: '/accessibility', label: t('common.accessibility') },
      ],
    },
  ];

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Logo />
          <p className={styles.blurb}>{t('common.store.footerBlurb')}</p>
        </div>

        {columns.map((column) => (
          <nav key={column.title} className={styles.column} aria-label={column.title}>
            <h2 className={styles.heading}>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
              {column.title === t('common.store.company') && (
                <li>
                  <button type="button" className={styles.linkButton} onClick={openConsentSettings}>
                    {t('consent.cookieSettings')}
                  </button>
                </li>
              )}
            </ul>
          </nav>
        ))}
      </div>

      <div className={styles.legal}>
        <p className={styles.disclosure}>{t('common.store.affiliateNote')}</p>
        <p>
          © {year} Deals Saver. {t('common.allRightsReserved')}
        </p>
      </div>
    </footer>
  );
}
