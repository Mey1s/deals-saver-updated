import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import connectDB from '@/lib/db/connect';
import ProductModel, { IProduct } from '@/lib/db/models/product';
import { cache } from 'react';
import styles from './page.module.css';
import HeroSection from '@/components/HeroSection';
import CtaSection from '@/components/CtaSection';

// Import translations directly
import enCommon from '@/locales/en/common.json';
import heCommon from '@/locales/he/common.json';
import esCommon from '@/locales/es/common.json';

// Simple server-side translation without relying on cookies
// Just using default English translations
const t = enCommon.common;

// Function to properly serialize MongoDB documents
const serializeDocument = (doc: any): IProduct => {
  const plainDoc = JSON.parse(JSON.stringify(doc));
  
  // Ensure _id is a string
  if (plainDoc._id) {
    plainDoc._id = plainDoc._id.toString();
  }
  
  return plainDoc as IProduct;
};

// Cache data fetching requests
const getCachedFeaturedProducts = cache(async () => {
  await connectDB();
  // Get products with highest discounts (max 6)
  const products = await ProductModel.find({})
    .select('title price originalPrice discount imageUrls videoUrls asin category affiliateLink') // Select only needed fields
    .sort({ discount: -1 })
    .limit(6)
    .lean();
    
  // Serialize products to plain objects
  return products.map(serializeDocument);
});

const getCachedNewProducts = cache(async () => {
  await connectDB();
  // Get newest products (max 8)
  const products = await ProductModel.find({})
    .select('title price originalPrice discount imageUrls videoUrls asin category affiliateLink') // Select only needed fields
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();
    
  // Serialize products to plain objects
  return products.map(serializeDocument);
});

export default async function Home() {
  const [featuredProducts, newProducts] = await Promise.all([
    getCachedFeaturedProducts(),
    getCachedNewProducts(),
  ]);

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <HeroSection 
        title={t.findAmazingDeals}
        description={t.discoverDiscounts}
        buttonText={t.browseAllDeals}
      />

      {/* Featured Products */}
      <section>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{t.featured}</h2>
          <Link 
            href="/products?sortBy=discount-desc" 
            className={styles.viewAllLink}
          >
            {t.viewAll}
          </Link>
        </div>
        
        {featuredProducts.length > 0 ? (
          <div className={styles.productsGrid}>
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className={styles.noProductsMessage}>
            {t.noFeaturedProducts}
          </p>
        )}
      </section>

      {/* New Arrivals */}
      <section>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{t.newItems}</h2>
          <Link 
            href="/products?sortBy=newest" 
            className={styles.viewAllLink}
          >
            {t.viewAll}
          </Link>
        </div>
        
        {newProducts.length > 0 ? (
          <div className={styles.productsGrid}>
            {newProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className={styles.noProductsMessage}>
            {t.noNewProducts}
          </p>
        )}
      </section>

      {/* Call to Action */}
      <CtaSection
        titleText={t.neverMissDeal}
        descriptionText={t.joinCommunity}
        buttonText={t.exploreAllDeals}
      />
    </div>
  );
}
