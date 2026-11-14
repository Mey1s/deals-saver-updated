import type { IProduct } from '@/lib/db/models/product';
import ProductCard from './ProductCard';
import styles from './ProductGrid.module.css';

interface ProductGridProps {
  products: IProduct[];
  /** Number of leading cards to load eagerly. */
  priorityCount?: number;
  dense?: boolean;
}

export default function ProductGrid({ products, priorityCount = 0, dense = false }: ProductGridProps) {
  return (
    <ul className={`${styles.grid} ${dense ? styles.dense : ''}`}>
      {products.map((product, index) => (
        <li key={product._id}>
          <ProductCard product={product} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
