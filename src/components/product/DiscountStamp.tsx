import styles from './DiscountStamp.module.css';

interface DiscountStampProps {
  discount: number;
  size?: 'sm' | 'lg';
  className?: string;
}

/** Rubber-stamp style discount badge. Renders nothing for 0%. */
export default function DiscountStamp({ discount, size = 'sm', className = '' }: DiscountStampProps) {
  if (!discount || discount <= 0) return null;
  return (
    <span className={`${styles.stamp} ${styles[size]} ${className}`} aria-label={`${discount}% off`}>
      <span className={styles.value} aria-hidden="true">
        −{discount}%
      </span>
      <span className={styles.label} aria-hidden="true">
        off
      </span>
    </span>
  );
}
