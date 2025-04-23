'use client';

import { memo } from 'react';
import { useTranslation } from 'next-i18next';
import Image from 'next/image';
import Link from 'next/link';
import { IProduct } from '@/lib/db/models/product';

interface ProductCardProps {
  product: IProduct;
}

const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const { t } = useTranslation('common');
  
  // Create a slug for the product URL
  const slug = `${product.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${product.asin}`;
  
  return (
    <div className="group relative overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow duration-200">
      <Link href={`/product/${slug}`}>
        <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
          <Image
            src={product.images[0] || '/placeholder-product.jpg'}
            alt={product.title}
            width={300}
            height={300}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </div>
        
        {product.discount > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white dark:text-white text-xs font-bold px-2 py-1 rounded">
            -{product.discount}%
          </div>
        )}
      </Link>
      
      <div className="p-4">
        <Link href={`/product/${slug}`}>
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-2 min-h-[40px]">
            {product.title}
          </h3>
        </Link>
        
        <div className="mt-2 flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              ${product.price.toFixed(2)}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="text-sm text-gray-500 dark:text-gray-400 line-through">
                ${product.originalPrice.toFixed(2)}
              </p>
            )}
          </div>
          
          <a
            href={product.affiliateLink}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white dark:text-white shadow-sm hover:bg-primary-dark transition-colors duration-200"
          >
            {t('common.buyNow')}
          </a>
        </div>
      </div>
    </div>
  );
});

export default ProductCard; 