import Link from 'next/link';
import styles from './admin-ui.module.css';

export default function Pager({ page, totalPages, href }: { page: number; totalPages: number; href: (page: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav className={styles.pager} aria-label="Pagination">
      {page > 1 ? <Link href={href(page - 1)}>← Previous</Link> : <span aria-disabled="true">← Previous</span>}
      <span>
        {page} / {totalPages}
      </span>
      {page < totalPages ? <Link href={href(page + 1)}>Next →</Link> : <span aria-disabled="true">Next →</span>}
    </nav>
  );
}
