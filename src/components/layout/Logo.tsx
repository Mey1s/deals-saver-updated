import Link from 'next/link';
import styles from './Logo.module.css';

/** Brand mark: a punched price tag with a percent sign, plus the wordmark. */
export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className={styles.logo} onClick={onClick} aria-label="Deals Saver — home">
      <svg className={styles.mark} viewBox="0 0 40 40" aria-hidden="true">
        <path
          className={styles.tag}
          d="M21.6 3.2h12.2a3 3 0 0 1 3 3v12.2a3 3 0 0 1-.9 2.1L20.5 35.9a3 3 0 0 1-4.2 0L4.1 23.7a3 3 0 0 1 0-4.2L19.5 4.1a3 3 0 0 1 2.1-.9Z"
        />
        <circle className={styles.hole} cx="29.5" cy="10.5" r="2.6" />
        <text className={styles.glyph} x="19.5" y="25.5" textAnchor="middle">
          %
        </text>
      </svg>
      <span className={styles.word}>
        Deals<span className={styles.accent}>Saver</span>
      </span>
    </Link>
  );
}
