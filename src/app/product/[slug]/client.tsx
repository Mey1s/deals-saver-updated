'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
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
  
  // Update the document theme attribute when the theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className={styles.container} data-theme={theme}>
      <div className={styles.productGrid}>
        {/* Product images */}
        <div className={styles.imageContainer}>
          <div className={styles.imageWrapper}>
            <Image
              src={product.imageUrls[0] || "/placeholder-product.jpg"}
              alt={product.title}
              width={600}
              height={600}
              className={styles.mainImage}
              priority={true}
            />
            
            {/* Add discount tag for main product image */}
            {product.discount > 0 && (
              <div className={styles.discountTag}>
                -{product.discount}%
              </div>
            )}

            {/* Image thumbnails if there are multiple images */}
            {product.imageUrls.length > 1 && (
              <div className={styles.thumbnailContainer}>
                {product.imageUrls.map((image: string, index: number) => (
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
          <h1 className={styles.productTitle}>{product.title}</h1>

          <div className={styles.priceContainer}>
            <h2 className={styles.srOnly}>Product information</h2>
            <p className={styles.currentPrice}>${product.price.toFixed(2)}</p>
            {product.originalPrice &&
              product.originalPrice > product.price && (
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

          <div className={styles.buttonContainer}>
            {/* Buy button */}
            <BuyButton
              href={formattedAffiliateLink}
              className={styles.buyButton}
              iconClassName={styles.buyIcon}
            >
              {enCommon.common.buyOnAmazon}
            </BuyButton>
          </div>

          <div className={styles.descriptionContainer}>
            <h2 className={styles.descriptionTitle}>Description</h2>

            <p className={styles.descriptionContent}>{product.description}</p>
          </div>

          {/* Videos section - display if available */}
          {product.videoUrls && product.videoUrls.length > 0 && (
            <div className={styles.videosContainer}>
              <h2 className={styles.videosTitle}>Product Videos</h2>
              <div className={styles.videosList}>
                {product.videoUrls.map((videoUrl: string, index: number) => (
                  <div key={index} className={styles.videoWrapper}>
                    <iframe
                      src={videoUrl}
                      title={`${product.title} - video ${index + 1}`}
                      className={styles.videoFrame}
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}


        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <div className={styles.relatedProductsSection}>
          <div>
            <h2 className={styles.sectionTitle}>Related Products</h2>
          </div>
          <div className={styles.productsGrid}>
            {relatedProducts.map((relProduct: IProduct) => {
              const relProductSlug = `${relProduct.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")}-${relProduct.asin}`;
              
              // Format the affiliate link for the related product
              const relProductLink = formatAffiliateLink(relProduct.affiliateLink || '');
              
              return (
                <div key={relProduct._id} className={styles.productCard}>
                  <Link href={`/product/${relProductSlug}`}>
                    <div className={styles.productImageContainer}>
                      <Image
                        src={
                          relProduct.imageUrls[0] || "/placeholder-product.jpg"
                        }
                        alt={relProduct.title}
                        width={300}
                        height={300}
                        className={styles.productCardImage}
                        loading="lazy"
                      />
                      
                      {relProduct.discount > 0 && (
                        <div className={styles.discountTag}>
                          -{relProduct.discount}%
                        </div>
                      )}
                    </div>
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
                        {relProduct.originalPrice &&
                          relProduct.originalPrice > relProduct.price && (
                            <p className={styles.cardOriginalPrice}>
                              ${relProduct.originalPrice.toFixed(2)}
                            </p>
                          )}
                      </div>

                      <RelatedProductBuyButton
                        href={relProductLink}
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