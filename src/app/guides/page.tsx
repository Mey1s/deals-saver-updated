import Link from 'next/link';
import Image from 'next/image';
import styles from '../content.module.css';

export const metadata = {
  title: 'Shopping guides',
  description: 'Discover expert shopping guides, money-saving strategies, and insider tips to maximize your savings. Learn how to find the best deals and make smarter purchasing decisions.',
  keywords: 'shopping tips, money saving, deal hunting, smart shopping, discount strategies, price comparison',
};

export default function GuidesPage() {
  const guides = [
    {
      id: 'deal-hunting-basics',
      title: 'The Complete Guide to Deal Hunting',
      description: 'Master the art of finding genuine deals and avoiding fake discounts. Learn the insider secrets that professional deal hunters use.',
      readTime: '8 min read',
      category: 'Beginner',
      image: '/guides/deal-hunting-basics.svg',
      slug: 'deal-hunting-basics',
      available: true
    },
    {
      id: 'seasonal-shopping',
      title: 'Seasonal Shopping Calendar: When to Buy Everything',
      description: 'Discover the best times of year to buy specific products and save up to 70% on your purchases.',
      readTime: '12 min read',
      category: 'Strategy',
      image: '/guides/seasonal-shopping.svg',
      slug: 'seasonal-shopping-calendar'
    },
    {
      id: 'price-tracking',
      title: 'Price Tracking Mastery: Never Overpay Again',
      description: 'Learn how to track price history, set alerts, and time your purchases for maximum savings.',
      readTime: '6 min read',
      category: 'Tools',
      image: '/guides/price-tracking.svg',
      slug: 'price-tracking-mastery'
    },
    {
      id: 'coupon-stacking',
      title: 'Advanced Coupon Stacking Techniques',
      description: 'Combine multiple discounts, cashback offers, and promotional codes to maximize your savings.',
      readTime: '10 min read',
      category: 'Advanced',
      image: '/guides/coupon-stacking.svg',
      slug: 'coupon-stacking-techniques'
    },
    {
      id: 'budget-shopping',
      title: 'Budget Shopping: Quality on a Shoestring',
      description: 'Find high-quality products without breaking the bank. Smart strategies for budget-conscious shoppers.',
      readTime: '7 min read',
      category: 'Budget',
      image: '/guides/budget-shopping.svg',
      slug: 'budget-shopping-guide'
    },
    {
      id: 'gift-savings',
      title: 'Holiday & Gift Shopping Savings Guide',
      description: 'Save money on gifts year-round with strategic planning and smart shopping techniques.',
      readTime: '9 min read',
      category: 'Holiday',
      image: '/guides/gift-savings.svg',
      slug: 'holiday-gift-savings'
    }
  ];

  const categories = ['All', 'Beginner', 'Strategy', 'Tools', 'Advanced', 'Budget', 'Holiday'];

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Smart Shopping Guides</h1>
            <p className={styles.heroDescription}>
              Expert tips, strategies, and insider knowledge to help you save more money and shop smarter. 
              Learn from professional deal hunters and bargain experts.
            </p>
          </div>
        </div>
        <div className={styles.heroBackground}></div>
      </section>

      {/* Introduction Section */}
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <div className={styles.pageContent}>
            <h2 className={styles.sectionTitle}>Why Our Guides Matter</h2>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '2rem',
              marginBottom: '3rem'
            }}>
              <div style={{ 
                padding: '2rem', 
                borderRadius: '0.5rem', 
                backgroundColor: 'var(--color-card-background)',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}>
                <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>💰 Save More Money</h3>
                <p>Learn techniques that can save you 30-70% on your purchases through strategic shopping.</p>
              </div>
              <div style={{ 
                padding: '2rem', 
                borderRadius: '0.5rem', 
                backgroundColor: 'var(--color-card-background)',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}>
                <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>🎯 Shop Smarter</h3>
                <p>Avoid common shopping mistakes and make informed decisions with expert guidance.</p>
              </div>
              <div style={{ 
                padding: '2rem', 
                borderRadius: '0.5rem', 
                backgroundColor: 'var(--color-card-background)',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}>
                <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>⏰ Save Time</h3>
                <p>Efficient strategies to find the best deals quickly without endless searching.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Filter */}
      <section style={{ 
        padding: '2rem 1rem', 
        backgroundColor: 'var(--color-background-secondary)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '1rem',
            justifyContent: 'center',
            marginBottom: '2rem'
          }}>
            {categories.map((category) => (
              <button
                key={category}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '2rem',
                  border: category === 'All' ? '2px solid var(--color-primary)' : '2px solid var(--color-border)',
                  backgroundColor: category === 'All' ? 'var(--color-primary)' : 'transparent',
                  color: category === 'All' ? 'white' : 'var(--color-text)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Guides Grid */}
      <section style={{ padding: '3rem 1rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>All Guides</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
            gap: '2rem',
            marginTop: '2rem'
          }}>
            {guides.map((guide) => (
              <article 
                key={guide.id}
                style={{ 
                  borderRadius: '0.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  overflow: 'hidden',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                }}
              >
                <div style={{ position: 'relative', height: '200px' }}>
                  <Image
                    src={guide.image}
                    alt={guide.title}
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '1rem',
                    left: '1rem',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '1rem',
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--tag-ink)',
                    fontSize: '0.875rem',
                    fontWeight: '600'
                  }}>
                    {guide.category}
                  </div>
                </div>
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '700', 
                    marginBottom: '0.75rem',
                    color: 'var(--color-heading)'
                  }}>
                    {guide.title}
                  </h3>
                  <p style={{ 
                    color: 'var(--color-text-secondary)', 
                    marginBottom: '1rem',
                    lineHeight: '1.6'
                  }}>
                    {guide.description}
                  </p>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center' 
                  }}>
                    <span style={{ 
                      color: 'var(--color-text-secondary)', 
                      fontSize: '0.875rem' 
                    }}>
                      {guide.readTime}
                    </span>
                    {'available' in guide ? (
                    <Link 
                        href={`/guides/${guide.slug}`}
                        style={{
                          color: 'var(--color-primary)',
                          fontWeight: '600',
                          textDecoration: 'none',
                          padding: '0.5rem 1rem',
                          borderRadius: '0.25rem',
                          border: '2px solid var(--color-primary)',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        Read Guide →
                      </Link>
                    ) : (
                      <span style={{ color: 'var(--ink-3)', fontWeight: 600, fontSize: '0.875rem' }}>Coming soon</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Expert Tips Section */}
      <section style={{ 
        padding: '4rem 1rem', 
        backgroundColor: 'var(--color-background-secondary)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>Quick Expert Tips</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '2rem',
            marginTop: '2rem'
          }}>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>🔍 Research First</h3>
              <p>Always check price history before buying. A 50% discount means nothing if the original price was inflated.</p>
            </div>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>📅 Time Your Purchases</h3>
              <p>Major sales happen predictably. Back-to-school in August, Black Friday, end-of-season clearances.</p>
            </div>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>💳 Stack Discounts</h3>
              <p>Combine store sales, cashback cards, manufacturer coupons, and loyalty rewards for maximum savings.</p>
            </div>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>🛒 Quality Over Quantity</h3>
              <p>A quality item at 30% off is better than a cheap item at 70% off that breaks in months.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <h2 className={styles.ctaTitle}>Start Your Smart Shopping Journey</h2>
        <p className={styles.ctaDescription}>
          Join thousands of savvy shoppers who save hundreds of dollars every month with our expert guidance.
        </p>
        <div className={styles.buttonContainer}>
          <Link href="/products" className={styles.button}>
            Browse Current Deals
          </Link>
        </div>
      </section>

      <div style={{ textAlign: 'center', margin: '2rem 0' }}>
        <Link href="/" className={styles.backLink} style={{ 
          display: 'inline-block',
          padding: '0.75rem 1.5rem',
          backgroundColor: 'transparent',
          color: 'var(--color-primary)',
          fontWeight: '600',
          borderRadius: '0.375rem',
          border: '2px solid var(--color-primary)',
          textDecoration: 'none',
          transition: 'all 0.3s ease',
        }}>
          Back to Home
        </Link>
      </div>
    </div>
  );
}
