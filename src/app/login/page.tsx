import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { requireAdmin, safeRedirectPath } from '@/lib/auth/guards';
import LoginForm from './LoginForm';
import styles from './login.module.css';

export const metadata: Metadata = {
  title: 'Sign in',
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const target = safeRedirectPath((await searchParams).redirect);
  if ((await requireAdmin()).ok) redirect(target);

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <p className={styles.kicker}>Staff only</p>
        <h1 className={styles.title}>Sign in to the deal desk</h1>
        <LoginForm redirectTo={target} />
      </div>
    </div>
  );
}
