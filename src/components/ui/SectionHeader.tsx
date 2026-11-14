import Link from 'next/link';
import styles from './SectionHeader.module.css';

interface SectionHeaderProps {
  id: string;
  kicker: string;
  title: string;
  href?: string;
  linkLabel?: string;
}

export default function SectionHeader({ id, kicker, title, href, linkLabel }: SectionHeaderProps) {
  return (
    <div className={styles.header}>
      <div>
        <p className={styles.kicker}>{kicker}</p>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
      </div>
      {href && linkLabel && (
        <Link href={href} className={styles.link}>
          {linkLabel} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}
