'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trackEvent, trackMenuToggle } from '@/lib/analytics';
import Logo from './Logo';
import { SearchBox, SearchBoxFromUrl } from './SearchBox';
import ThemeToggle from './ThemeToggle';
import styles from './Header.module.css';

const NAV = [
  { href: '/products', key: 'common.store.deals' },
  { href: '/categories', key: 'common.categories' },
  { href: '/guides', key: 'common.store.guides' },
  { href: '/how-it-works', key: 'common.store.howItWorks' },
  { href: '/about', key: 'common.about' },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`) || (href === '/products' && pathname.startsWith('/product/'));
}

export default function Header() {
  const { t } = useTranslation('common');
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/session')
      .then((res) => res.json())
      .then((data: { isAdmin?: boolean }) => !cancelled && setIsAdmin(Boolean(data.isAdmin)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Close the drawer on navigation and lock page scroll while it is open.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const links = isAdmin ? [...NAV, { href: '/admin', key: 'common.store.admin' } as const] : NAV;
  const closeMenu = () => setMenuOpen(false);

  const navLinks = (className: string) =>
    links.map((link) => (
      <Link
        key={link.href}
        href={link.href}
        className={className}
        aria-current={isActive(pathname, link.href) ? 'page' : undefined}
        onClick={() => trackEvent('nav_click', { href: link.href })}
      >
        {t(link.key)}
      </Link>
    ));

  return (
    <>
      <div className={styles.announcement}>
        <p>
          <span className={styles.dot} aria-hidden="true" />
          {t('common.store.announcement')}
        </p>
      </div>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Logo />

          <nav className={styles.nav} aria-label="Main">
            {navLinks(styles.navLink)}
          </nav>

          <div className={styles.search}>
            <Suspense fallback={<SearchBox />}>
              <SearchBoxFromUrl />
            </Suspense>
          </div>

          <div className={styles.actions}>
            <ThemeToggle />
            <button
              type="button"
              className={`${styles.iconButton} ${styles.menuButton}`}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t('common.close') : t('common.menu')}
              onClick={() => {
                setMenuOpen((open) => !open);
                trackMenuToggle(menuOpen ? 'close' : 'open');
              }}
            >
              <span className={styles.burger} data-open={menuOpen} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className={styles.backdrop} data-open={menuOpen} onClick={closeMenu} aria-hidden="true" />
      <div id="mobile-menu" className={styles.drawer} data-open={menuOpen} aria-hidden={!menuOpen} inert={!menuOpen}>
        <div className={styles.drawerSearch}>
          <Suspense fallback={<SearchBox onNavigate={closeMenu} />}>
            <SearchBoxFromUrl onNavigate={closeMenu} />
          </Suspense>
        </div>
        <nav className={styles.drawerNav} aria-label="Mobile">
          {navLinks(styles.drawerLink)}
          <Link href="/faq" className={styles.drawerLink}>
            {t('common.store.faq')}
          </Link>
        </nav>
      </div>
    </>
  );
}
