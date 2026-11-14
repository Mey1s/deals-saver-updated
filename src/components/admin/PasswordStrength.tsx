'use client';

import styles from './admin-ui.module.css';

/** Rough strength meter (length + character variety). The server enforces the real rules. */
export default function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  const score = Math.min(4, Math.floor(password.length / 6) + classes - 1);
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const level = password.length < 12 ? 0 : Math.max(1, score);
  return (
    <span className={styles.strength} data-level={level}>
      <span className={styles.strengthBar} aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} data-on={i <= level} />
        ))}
      </span>
      <span>{password.length < 12 ? `${12 - password.length} more characters` : labels[level]}</span>
    </span>
  );
}
