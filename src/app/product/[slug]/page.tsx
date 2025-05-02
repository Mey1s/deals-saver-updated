import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import connectDB from '@/lib/db/connect';
import ProductModel, { IProduct } from '@/lib/db/models/product';
import { serializeDocument, serializeDocuments } from '@/lib/utils/mongodb';
import { enCommon } from '@/lib/translations/en';
import styles from './product.module.css';

interface ProductPageProps {
  params: {
    slug: string;
  };
}

// Generate metadata for the page
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  // Await params before accessing it
  const resolvedParams = await Promise.resolve(params);
  const product = await getCachedProduct(resolvedParams.slug);
  
  if (!product) {
    return {
      title: enCommon.common.notFound,
    };
  }
  
  return {
    title: `${product.title} | ${enCommon.common.title}`,
    description: product.description.substring(0, 160),
    openGraph: {
      images: [product.images[0]],
    },
  };
}

// Cache the product data fetching
const getCachedProduct = cache(async (slug: string): Promise<IProduct | null> => {
  await connectDB();
  
  // Extract ASIN from the slug
  const asin = slug.split('-').pop() || '';
  
  // Fetch the product data
  const product = await ProductModel.findOne({ asin })
    .select('title price originalPrice discount images asin category description affiliateLink createdAt') // Select only needed fields
    .lean();
  
  return product ? serializeDocument<IProduct>(product) : null;
});

// Cache related products fetching
const getCachedRelatedProducts = cache(async (category: string, currentAsin: string) => {
  await connectDB();
  
  const products = await ProductModel.find({
    category,
    asin: { $ne: currentAsin }
  })
    .select('title price originalPrice discount images asin shortCode category') // Select only needed fields
    .limit(4)
    .lean();
  
  return serializeDocuments<IProduct>(products);
});

export default async function ProductPage({ params }: ProductPageProps) {
  // Await params before accessing it
  const resolvedParams = await Promise.resolve(params);
  const product = await getCachedProduct(resolvedParams.slug);
  
  if (!product) {
    notFound();
  }
  
  const relatedProducts = await getCachedRelatedProducts(product.category, product.asin);
  
  return (
    <div className={styles.container}>
      <div className={styles.productGrid}>
        {/* Product images */}
        <div className={styles.imageContainer}>
          <div className={styles.imageWrapper}>
            <Image
              src={product.images[0] || '/placeholder-product.jpg'}
              alt={product.title}
              width={600}
              height={600}
              className={styles.mainImage}
              priority={true}
            />
            
            {/* Image thumbnails if there are multiple images */}
            {product.images.length > 1 && (
              <div className={styles.thumbnailContainer}>
                {product.images.map((image: string, index: number) => (
                  <div 
                    key={index}
                    className={styles.thumbnailWrapper}
                  >
                    <Image
                      src={image}
                      alt={`${product.title} - image ${index + 1}`}
                      width={64}
                      height={64}
                      className={styles.thumbnailImage}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Product details */}
        <div className={styles.productDetails}>
          <h1 className={styles.productTitle}>
            {product.title}
          </h1>
          
          <div className={styles.priceContainer}>
            <h2 className={styles.srOnly}>Product information</h2>
            <p className={styles.currentPrice}>
              ${product.price.toFixed(2)}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <p className={styles.originalPrice}>
                  ${product.originalPrice.toFixed(2)}
                </p>
                <p className={styles.discountBadge}>
                  -{product.discount}%
                </p>
              </>
            )}
          </div>
          
          <div className={styles.descriptionContainer}>
            <h2 className={styles.descriptionTitle}>Description</h2>

            <div
              className={styles.descriptionContent}
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </div>
          
          <div className={styles.buttonContainer}>
            <a
              href={product.affiliateLink}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.buyButton}
            >
              {enCommon.common.buyOnAmazon}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={styles.buyIcon}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
      
      {/* Related products */}
      {relatedProducts.length > 0 && (
        <div className={styles.relatedProductsSection}>
          <div>
            <h2 className={styles.sectionTitle}>
              Related Products
            </h2>
          </div>
          <div className={styles.productsGrid}>
            {relatedProducts.map((relProduct: IProduct) => {
              const relProductSlug = `${relProduct.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${relProduct.asin}`;
              return (
                <div key={relProduct._id} className={styles.productCard}>
                  <Link href={`/product/${relProductSlug}`}>
                    <div className={styles.productImageContainer}>
                      <Image
                        src={relProduct.images[0] || '/placeholder-product.jpg'}
                        alt={relProduct.title}
                        width={300}
                        height={300}
                        className={styles.productCardImage}
                        loading="lazy"
                      />
                    </div>
                    
                    {relProduct.discount > 0 && (
                      <div className={styles.discountTag}>
                        -{relProduct.discount}%
                      </div>
                    )}
                  </Link>
                  
                  <div className={styles.cardContent}>
                    <Link href={`/product/${relProductSlug}`}>
                      <h3 className={styles.productCardTitle}>
                        {relProduct.title}
                      </h3>
                      <p className={styles.productCategory}>
                        {relProduct.category}
                      </p>
                    </Link>
                    
                    <div className={styles.cardFooter}>
                      <div className={styles.priceInfo}>
                        <p className={styles.cardPrice}>
                          ${relProduct.price.toFixed(2)}
                        </p>
                        {relProduct.originalPrice && relProduct.originalPrice > relProduct.price && (
                          <p className={styles.cardOriginalPrice}>
                            ${relProduct.originalPrice.toFixed(2)}
                          </p>
                        )}
                      </div>
                      
                      <a
                        href={relProduct.affiliateLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.buyNowButton}
                      >
                        {enCommon.common.buyNow}
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
} 