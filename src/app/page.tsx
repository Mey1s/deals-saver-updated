import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import connectDB from '@/lib/db/connect';
import ProductModel, { IProduct } from '@/lib/db/models/product';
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

// Set revalidation period - adjust as needed based on your data update frequency
export const revalidate = 60; // revalidate this page every 60 seconds

// Function to properly serialize MongoDB documents
const serializeDocument = (doc: any): IProduct => {
  const plainDoc = JSON.parse(JSON.stringify(doc));
  
  // Ensure _id is a string
  if (plainDoc._id) {
    plainDoc._id = plainDoc._id.toString();
  }
  
  return plainDoc as IProduct;
};

// Data fetching functions with built-in Next.js revalidation
async function getFeaturedProducts() {
  await connectDB();
  // Get products with highest discounts (max 6)
  const products = await ProductModel.find({})
    .select('title price originalPrice discount imageUrls videoUrls asin category affiliateLink') // Select only needed fields
    .sort({ discount: -1 })
    .limit(8)
    .lean();
    
  // Serialize products to plain objects
  return products.map(serializeDocument);
}

async function getNewProducts() {
  await connectDB();
  // Get newest products (max 8)
  const products = await ProductModel.find({})
    .select('title price originalPrice discount imageUrls videoUrls asin category affiliateLink') // Select only needed fields
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();
    
  // Serialize products to plain objects
  return products.map(serializeDocument);
}

export default async function Home() {
  const [featuredProducts, newProducts] = await Promise.all([
    getFeaturedProducts(),
    getNewProducts(),
  ]);

  return (
    <main className={styles.container}>
      {/* Hero Section */}
      <HeroSection 
        title="Find Amazing Deals"
        description={t.discoverDiscounts}
        buttonText="Browse All Deals"
      />

      {/* Featured Products */}
      {/* <section aria-labelledby="featured-items-title">
        <div className={styles.sectionHeader}>
          <h2 id="featured-items-title" className={styles.sectionTitle}>{t.featured}</h2>
          <Link 
            href="/products?sortBy=discount-desc" 
            className={styles.viewAllLink}
            aria-label={`${t.viewAll} ${t.featured.toLowerCase()}`}
          >
            {t.viewAll}
          </Link>
        </div>
        
        {featuredProducts.length > 0 ? (
          <div 
            className={styles.productsGrid}
            role="region"
            aria-label="Featured products grid"
          >
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p 
            className={styles.noProductsMessage}
            role="status"
          >
            {t.noFeaturedProducts}
          </p>
        )}
      </section> */}

      {/* New Products */}
      <section aria-labelledby="new-items-title">
        <div className={styles.sectionHeader}>
          <h2 id="new-items-title" className={styles.sectionTitle}>New Products</h2>
          <Link 
            href="/products?sortBy=newest" 
            className={styles.viewAllLink}
            aria-label={`${t.viewAll} new products`}
          >
            {t.viewAll}
          </Link>
        </div>
        
        {newProducts.length > 0 ? (
          <div 
            className={styles.productsGrid}
            role="region"
            aria-label="New products grid"
          >
            {newProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
                  <p 
          className={styles.noProductsMessage}
          role="status"
        >
          No new products found. Check back soon!
        </p>
        )}
      </section>

      {/* Call to Action */}
      <CtaSection
        titleText="Never Miss a Deal"
        descriptionText="Join our community to get notified about the best deals as soon as they're available."
        buttonText="Explore All Deals"
      />
    </main>
  );
}
