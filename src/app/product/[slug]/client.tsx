'use client';

import Image from "next/image";
import Link from "next/link";
import { IProduct } from "@/lib/db/models/product";
import { formatAffiliateLink } from "@/lib/utils";
import { enCommon } from "@/lib/translations/en";
import { useTheme } from "@/components/ThemeProvider";
import BuyButton from "@/components/ui/BuyButton";
import RelatedProductBuyButton from "@/components/ui/RelatedProductBuyButton";
import styles from "./product.module.css";

interface ProductContentProps {
  product: IProduct;
  relatedProducts: IProduct[];
  formattedAffiliateLink: string;
}

export default function ClientProductContent({ 
  product, 
  relatedProducts, 
  formattedAffiliateLink 
}: ProductContentProps) {
  const { theme } = useTheme();

  return (
    <div className={styles.container}>
      <div className={styles.productGrid}>
        {/* Product images */}
        <div className={styles.imageContainer}>
          <div className={styles.imageWrapper}>
            <Image
              src={product.images[0] || "/placeholder-product.jpg"}
              alt={product.title}
              width={600}
              height={600}
              className={styles.mainImage}
              priority={true}
            />
            
            {/* Add discount tag for main product image */}
            {product.discount > 0 && (
              <div className={`${styles.discountTag} ${theme === 'dark' ? styles.dark : ''}`}>
                -{product.discount}%
              </div>
            )}

            {/* Image thumbnails if there are multiple images */}
            {product.images.length > 1 && (
              <div className={styles.thumbnailContainer}>
                {product.images.map((image: string, index: number) => (
                  <div key={index} className={styles.thumbnailWrapper}>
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
          <h1 className={`${styles.productTitle} ${theme === 'dark' ? styles.dark : ''}`}>{product.title}</h1>

          <div className={styles.priceContainer}>
            <h2 className={styles.srOnly}>Product information</h2>
            <p className={`${styles.currentPrice} ${theme === 'dark' ? styles.dark : ''}`}>${product.price.toFixed(2)}</p>
            {product.originalPrice &&
              product.originalPrice > product.price && (
                <>
                  <p className={`${styles.originalPrice} ${theme === 'dark' ? styles.dark : ''}`}>
                    ${product.originalPrice.toFixed(2)}
                  </p>
                  <p className={`${styles.discountBadge} ${theme === 'dark' ? styles.dark : ''}`}>
                    -{product.discount}%
                  </p>
                </>
              )}
          </div>

          <div className={styles.descriptionContainer}>
            <h2 className={`${styles.descriptionTitle} ${theme === 'dark' ? styles.dark : ''}`}>Description</h2>

            <p className={`${styles.descriptionContent} ${theme === 'dark' ? styles.dark : ''}`}>{product.description}</p>
          </div>

          <div className={styles.buttonContainer}>
            <BuyButton
              href={formattedAffiliateLink}
              className={styles.buyButton}
              iconClassName={styles.buyIcon}
            >
              {enCommon.common.buyOnAmazon}
            </BuyButton>
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <div className={styles.relatedProductsSection}>
          <div>
            <h2 className={`${styles.sectionTitle} ${theme === 'dark' ? styles.dark : ''}`}>Related Products</h2>
          </div>
          <div className={styles.productsGrid}>
            {relatedProducts.map((relProduct: IProduct) => {
              const relProductSlug = `${relProduct.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")}-${relProduct.asin}`;
              return (
                <div key={relProduct._id} className={styles.productCard}>
                  <Link href={`/product/${relProductSlug}`}>
                    <div className={styles.productImageContainer}>
                      <Image
                        src={
                          relProduct.images[0] || "/placeholder-product.jpg"
                        }
                        alt={relProduct.title}
                        width={300}
                        height={300}
                        className={styles.productCardImage}
                        loading="lazy"
                      />
                      
                      {relProduct.discount > 0 && (
                        <div className={`${styles.discountTag} ${theme === 'dark' ? styles.dark : ''}`}>
                          -{relProduct.discount}%
                        </div>
                      )}
                    </div>
                  </Link>

                  <div className={styles.cardContent}>
                    <Link href={`/product/${relProductSlug}`}>
                      <h3 className={`${styles.productCardTitle} ${theme === 'dark' ? styles.dark : ''}`}>
                        {relProduct.title}
                      </h3>
                      <p className={`${styles.productCategory} ${theme === 'dark' ? styles.dark : ''}`}>
                        {relProduct.category}
                      </p>
                    </Link>

                    <div className={styles.cardFooter}>
                      <div className={styles.priceInfo}>
                        <p className={`${styles.cardPrice} ${theme === 'dark' ? styles.dark : ''}`}>
                          ${relProduct.price.toFixed(2)}
                        </p>
                        {relProduct.originalPrice &&
                          relProduct.originalPrice > relProduct.price && (
                            <p className={`${styles.cardOriginalPrice} ${theme === 'dark' ? styles.dark : ''}`}>
                              ${relProduct.originalPrice.toFixed(2)}
                            </p>
                          )}
                      </div>

                      <RelatedProductBuyButton
                        href={formatAffiliateLink(relProduct.affiliateLink)}
                        className={styles.buyNowButton}
                      >
                        {enCommon.common.buyNow}
                      </RelatedProductBuyButton>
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