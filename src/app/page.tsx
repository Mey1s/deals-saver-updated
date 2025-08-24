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
        title={t.findAmazingDeals}
        description={t.discoverDiscounts}
        buttonText={t.browseAllDeals}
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

      {/* How It Works Section */}
      <section style={{ 
        padding: '4rem 1rem', 
        backgroundColor: 'var(--color-background-secondary)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>How Deals-Saver Works</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '2rem',
            marginTop: '2rem'
          }}>
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: '3rem', 
                marginBottom: '1rem',
                color: 'var(--color-primary)'
              }}>🔍</div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--color-heading)' }}>We Find Deals</h3>
              <p>Our advanced algorithms scan thousands of retailers 24/7 to discover the best deals and price drops.</p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: '3rem', 
                marginBottom: '1rem',
                color: 'var(--color-primary)'
              }}>✅</div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--color-heading)' }}>We Verify Quality</h3>
              <p>Every deal is manually reviewed by our expert team to ensure it offers genuine value and comes from reputable retailers.</p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: '3rem', 
                marginBottom: '1rem',
                color: 'var(--color-primary)'
              }}>💰</div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--color-heading)' }}>You Save Money</h3>
              <p>Browse our curated selection of verified deals and save hundreds of dollars on your favorite products.</p>
            </div>
          </div>
          
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link 
              href="/how-it-works"
              style={{
                padding: '1rem 2rem',
                backgroundColor: 'transparent',
                color: 'var(--color-primary)',
                border: '2px solid var(--color-primary)',
                borderRadius: '0.5rem',
                textDecoration: 'none',
                fontWeight: '600',
                transition: 'all 0.3s ease'
              }}
            >
              Learn More About Our Process →
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section style={{ padding: '4rem 1rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>Why Smart Shoppers Choose Deals-Saver</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '2rem',
            marginTop: '2rem'
          }}>
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>100% Verified Deals</h3>
              <p>Every deal is manually checked for authenticity. No fake discounts or inflated "original" prices.</p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Expert Curation</h3>
              <p>Our team of shopping experts curates only the most valuable deals worth your time and money.</p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Real-Time Updates</h3>
              <p>Deals are updated continuously. Expired offers are removed immediately so you never miss out.</p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Free Forever</h3>
              <p>No fees, no subscriptions, no hidden costs. Our service is completely free and always will be.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Shopping Tips Section */}
      <section style={{ 
        padding: '4rem 1rem', 
        backgroundColor: 'var(--color-background-secondary)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>Smart Shopping Tips</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '2rem',
            marginTop: '2rem'
          }}>
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>🕒 Time Your Purchases</h3>
              <p style={{ marginBottom: '1rem' }}>Major sales happen predictably. Electronics are cheapest during Black Friday, clothing at season ends, and appliances during holiday weekends.</p>
              <Link href="/guides/seasonal-shopping-calendar" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
                View Seasonal Calendar →
              </Link>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>🔍 Check Price History</h3>
              <p style={{ marginBottom: '1rem' }}>Before buying, verify that the "sale" price is actually a good deal. Many retailers inflate original prices to make discounts look better.</p>
              <Link href="/guides/deal-hunting-basics" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
                Learn How →
              </Link>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>💳 Stack Your Savings</h3>
              <p style={{ marginBottom: '1rem' }}>Combine store sales with cashback credit cards, coupon codes, and loyalty rewards for maximum savings of 40%+.</p>
              <Link href="/guides/coupon-stacking-techniques" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
                Master Stacking →
              </Link>
            </div>
          </div>
          
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link 
              href="/guides"
              style={{
                padding: '1rem 2rem',
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                borderRadius: '0.5rem',
                textDecoration: 'none',
                fontWeight: '600',
                transition: 'transform 0.3s ease'
              }}
            >
              Explore All Shopping Guides →
            </Link>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <CtaSection
        titleText={t.neverMissADeal}
        descriptionText="Join our community to get notified about the best deals as soon as they're available."
        buttonText={t.exploreAllDeals}
      />
    </main>
  );
}
