'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from './LogoutButton';
import styles from './admin-ui.module.css';

export const ADMIN_LINKS = [
  { href: '/admin', label: 'Overview', icon: '◎' },
  { href: '/admin/products', label: 'Products', icon: '▤' },
  { href: '/admin/add-product', label: 'Add product', icon: '＋' },
  { href: '/admin/import', label: 'Import from Amazon', icon: '⇣' },
  { href: '/admin/subscribers', label: 'Subscribers', icon: '✉' },
  { href: '/admin/team', label: 'Team', icon: '☺' },
  { href: '/admin/security', label: 'Security', icon: '⚿' },
  { href: '/admin/activity', label: 'Activity log', icon: '≡' },
] as const;

export default function AdminNav({ name }: { name: string }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === '/admin' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav className={styles.nav} aria-label="Admin">
      <div className={styles.navHead}>
        <span className={styles.badge}>Deal desk</span>
        <span className={styles.navUser} title={name}>
          {name}
        </span>
      </div>
      <ul>
        {ADMIN_LINKS.map((link) => (
          <li key={link.href}>
            <Link href={link.href} aria-current={isActive(link.href) ? 'page' : undefined}>
              <span aria-hidden="true" className={styles.navIcon}>
                {link.icon}
              </span>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className={styles.navFoot}>
        <kbd className={styles.kbd} title="Open the command palette">
          ⌘K
        </kbd>
        <Link href="/products" target="_blank" rel="noopener">
          View store ↗
        </Link>
        <LogoutButton className={styles.logout} />
      </div>
    </nav>
  );
}
