import Link from 'next/link';
import Image from 'next/image';
import styles from '../content.module.css';

export const metadata = {
  title: 'Shopping guides',
  description: 'Practical guides on spotting genuine Amazon discounts, reading price history and timing your purchases.',
  keywords: 'shopping tips, money saving, deal hunting, smart shopping, discount strategies, price comparison',
};

export default function GuidesPage() {
  const guides = [
    {
      id: 'deal-hunting-basics',
      title: 'The Complete Guide to Deal Hunting',
      description: 'How to tell a genuine discount from an inflated one, read price history, and time your purchases.',
      readTime: '8 min read',
      category: 'Beginner',
      image: '/guides/deal-hunting-basics.svg',
      slug: 'deal-hunting-basics',
      available: true
    },
    {
      id: 'seasonal-shopping',
      title: 'When to Buy on Amazon: A Month-by-Month Calendar',
      description: 'Which months tend to bring the best prices on TVs, laptops, appliances, clothing and more, and how to use the pattern.',
      readTime: '7 min read',
      category: 'Strategy',
      image: '/guides/seasonal-shopping.svg',
      slug: 'when-to-buy',
      available: true
    },
    {
      id: 'price-tracking',
      title: 'How to Read a Price History Chart',
      description: 'What the "% off" is really measured against, how to spot an inflated list price, and when to buy or wait.',
      readTime: '7 min read',
      category: 'Tools',
      image: '/guides/price-tracking.svg',
      slug: 'price-history',
      available: true
    },
    {
      id: 'coupon-stacking',
      title: "Amazon's Built-in Ways to Pay Less",
      description: 'Clippable coupons, Subscribe & Save, Amazon Resale, Renewed, multi-buy promotions and trade-in, and which ones stack.',
      readTime: '6 min read',
      category: 'Savings',
      image: '/guides/coupon-stacking.svg',
      slug: 'amazon-savings-programs',
      available: true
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

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Smart Shopping Guides</h1>
            <p className={styles.heroDescription}>
              Practical, no-fluff advice on telling a real discount from a fake one, and on when it actually pays to buy.
            </p>
          </div>
        </div>
        <div className={styles.heroBackground}></div>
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
            {guides.filter((guide) => 'available' in guide).map((guide) => (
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
          <h2 className={styles.sectionTitle}>Quick tips</h2>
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
          Every deal on the site shows its daily price history, so you can put these tips to work straight away.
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
