import Link from 'next/link';
import Image from 'next/image';
import styles from '../page.module.css';

export const metadata = {
  title: 'How Deals-Saver Works | Our Deal Verification Process & Technology',
  description: 'Discover how Deals-Saver finds, verifies, and curates the best deals. Learn about our proprietary technology and expert verification process.',
  keywords: 'deal verification, price tracking, deal curation, savings technology',
};

export default function HowItWorksPage() {
  return (
    <main className={styles.container}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>How Deals-Saver Works</h1>
            <p className={styles.heroDescription}>
              Behind the scenes of finding, verifying, and delivering the best deals to smart shoppers worldwide.
            </p>
          </div>
        </div>
        <div className={styles.heroBackground}></div>
      </section>

      {/* Process Overview */}
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h2 className={styles.sectionTitle}>Our 5-Step Process</h2>
          <div style={{ 
            display: 'grid', 
            gap: '3rem',
            marginTop: '3rem'
          }}>
            {/* Step 1 */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'auto 1fr', 
              gap: '2rem',
              alignItems: 'start'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '4rem',
                height: '4rem',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: '700',
                flexShrink: 0
              }}>
                1
              </div>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--color-heading)' }}>
                  🔍 Automated Discovery
                </h3>
                <p style={{ fontSize: '1.125rem', lineHeight: '1.7', marginBottom: '1rem' }}>
                  Our advanced algorithms continuously scan thousands of retailers 24/7, monitoring price changes, 
                  new promotions, and limited-time offers across millions of products.
                </p>
                <ul style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
                  <li>Real-time price monitoring across 500+ major retailers</li>
                  <li>Pattern recognition to identify genuine vs. fake sales</li>
                  <li>Machine learning algorithms that improve over time</li>
                  <li>Integration with major e-commerce APIs for instant updates</li>
                </ul>
              </div>
            </div>

            {/* Step 2 */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'auto 1fr', 
              gap: '2rem',
              alignItems: 'start'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '4rem',
                height: '4rem',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: '700',
                flexShrink: 0
              }}>
                2
              </div>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--color-heading)' }}>
                  ✅ Expert Verification
                </h3>
                <p style={{ fontSize: '1.125rem', lineHeight: '1.7', marginBottom: '1rem' }}>
                  Every deal goes through our rigorous verification process. Our team of deal experts manually reviews 
                  each offer to ensure it provides genuine value.
                </p>
                <ul style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
                  <li>Price history analysis to confirm genuine discounts</li>
                  <li>Retailer reputation and legitimacy verification</li>
                  <li>Product quality assessment and review analysis</li>
                  <li>Terms and conditions review for hidden restrictions</li>
                </ul>
              </div>
            </div>

            {/* Step 3 */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'auto 1fr', 
              gap: '2rem',
              alignItems: 'start'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '4rem',
                height: '4rem',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: '700',
                flexShrink: 0
              }}>
                3
              </div>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--color-heading)' }}>
                  🎯 Smart Curation
                </h3>
                <p style={{ fontSize: '1.125rem', lineHeight: '1.7', marginBottom: '1rem' }}>
                  We don't just show you every deal - we curate the best ones. Our scoring system ranks deals based on 
                  value, popularity, and user feedback to surface only the most worthwhile offers.
                </p>
                <ul style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
                  <li>Multi-factor scoring algorithm considering discount depth, product quality, and popularity</li>
                  <li>Category-specific expertise to identify standout deals in each sector</li>
                  <li>User feedback integration to improve curation quality</li>
                  <li>Seasonal and trending product prioritization</li>
                </ul>
              </div>
            </div>

            {/* Step 4 */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'auto 1fr', 
              gap: '2rem',
              alignItems: 'start'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '4rem',
                height: '4rem',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: '700',
                flexShrink: 0
              }}>
                4
              </div>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--color-heading)' }}>
                  📱 Instant Delivery
                </h3>
                <p style={{ fontSize: '1.125rem', lineHeight: '1.7', marginBottom: '1rem' }}>
                  The best deals are published to our platform immediately, with real-time updates ensuring you never miss out. 
                  Our notification system alerts you to deals matching your interests.
                </p>
                <ul style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
                  <li>Real-time website updates with new verified deals</li>
                  <li>Personalized email alerts based on your preferences</li>
                  <li>Mobile-optimized browsing for on-the-go deal hunting</li>
                  <li>Social sharing tools to help friends save money too</li>
                </ul>
              </div>
            </div>

            {/* Step 5 */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'auto 1fr', 
              gap: '2rem',
              alignItems: 'start'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '4rem',
                height: '4rem',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: '700',
                flexShrink: 0
              }}>
                5
              </div>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--color-heading)' }}>
                  🔄 Continuous Monitoring
                </h3>
                <p style={{ fontSize: '1.125rem', lineHeight: '1.7', marginBottom: '1rem' }}>
                  Our work doesn't stop after publishing a deal. We continuously monitor each offer to ensure it remains 
                  active, update pricing information, and remove expired deals immediately.
                </p>
                <ul style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
                  <li>Automated deal expiration detection and removal</li>
                  <li>Real-time price updates to reflect current offers</li>
                  <li>Stock availability monitoring where possible</li>
                  <li>User feedback collection to improve future curation</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Behind the Scenes */}
      <section style={{ 
        padding: '4rem 1rem', 
        backgroundColor: 'var(--color-background-secondary)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>The Technology Behind Our Success</h2>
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
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>🤖 AI-Powered Analysis</h3>
              <p style={{ lineHeight: '1.6' }}>
                Our machine learning algorithms analyze historical pricing data, seasonal trends, and market patterns 
                to predict the best deals and identify pricing anomalies that indicate genuine sales.
              </p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>⚡ Real-Time Processing</h3>
              <p style={{ lineHeight: '1.6' }}>
                Our cloud infrastructure processes millions of data points every hour, ensuring deals are discovered 
                and verified within minutes of becoming available, giving you the first chance to save.
              </p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>🔒 Security & Privacy</h3>
              <p style={{ lineHeight: '1.6' }}>
                We employ enterprise-grade security measures to protect your data and ensure safe browsing. 
                All affiliate links are verified and our platform is regularly audited for security vulnerabilities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quality Guarantee */}
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h2 className={styles.sectionTitle}>Our Quality Guarantee</h2>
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
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}>
              <div style={{ 
                fontSize: '3rem', 
                marginBottom: '1rem',
                color: 'var(--color-primary)'
              }}>
                100%
              </div>
              <h3 style={{ marginBottom: '1rem' }}>Verified Deals</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                Every deal on our platform is manually verified by our expert team before publication.
              </p>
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
              }}>
                24/7
              </div>
              <h3 style={{ marginBottom: '1rem' }}>Monitoring</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                Our systems work around the clock to find new deals and remove expired ones immediately.
              </p>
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
              }}>
                $1M+
              </div>
              <h3 style={{ marginBottom: '1rem' }}>Saved by Users</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                Our community has saved over $1 million using deals found through our platform.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Transparency Section */}
      <section style={{ 
        padding: '4rem 1rem', 
        backgroundColor: 'var(--color-background-secondary)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>Transparency & Trust</h2>
          <div style={{ marginTop: '2rem' }}>
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              marginBottom: '2rem'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>How We Make Money</h3>
              <p style={{ lineHeight: '1.7', marginBottom: '1rem' }}>
                We're transparent about our business model. When you make a purchase through our affiliate links, 
                we may earn a small commission from the retailer at no additional cost to you. This allows us to keep 
                our service free while maintaining our independence in deal selection.
              </p>
              <ul style={{ lineHeight: '1.6' }}>
                <li>Commissions never influence which deals we feature</li>
                <li>We prioritize user value over commission rates</li>
                <li>All affiliate relationships are clearly disclosed</li>
                <li>Our team is incentivized to find the best deals, not the highest commissions</li>
              </ul>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Editorial Independence</h3>
              <p style={{ lineHeight: '1.7' }}>
                Our editorial team operates independently from our business development team. Deal selection is based 
                solely on value to our users, not on commercial relationships. We maintain strict editorial guidelines 
                to ensure our recommendations remain unbiased and trustworthy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
          <div style={{ 
            display: 'grid', 
            gap: '2rem',
            marginTop: '2rem',
            maxWidth: '800px',
            margin: '2rem auto 0'
          }}>
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>How often do you update deals?</h3>
              <p style={{ lineHeight: '1.7' }}>
                Our systems update deals in real-time. New deals are typically published within 15 minutes of discovery, 
                and expired deals are removed immediately upon detection.
              </p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>How do you verify deal authenticity?</h3>
              <p style={{ lineHeight: '1.7' }}>
                Each deal goes through a multi-step verification process including price history analysis, 
                retailer legitimacy checks, and manual review by our expert team. We also continuously monitor 
                user feedback to maintain quality.
              </p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>What if a deal doesn't work?</h3>
              <p style={{ lineHeight: '1.7' }}>
                If you encounter a deal that doesn't work as described, please report it to us immediately. 
                We investigate all reports within 24 hours and remove any deals that don't meet our standards.
              </p>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Is Deals-Saver really free?</h3>
              <p style={{ lineHeight: '1.7' }}>
                Yes, our service is completely free for users. We're supported by affiliate commissions from retailers, 
                which allows us to provide our deal-finding service at no cost to you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <h2 className={styles.ctaTitle}>Experience the Difference</h2>
        <p className={styles.ctaDescription}>
          Join thousands of smart shoppers who trust Deals-Saver for genuine, verified deals that save real money.
        </p>
        <div className={styles.buttonContainer}>
          <Link href="/products" className={styles.button}>
            Browse Verified Deals
          </Link>
          <Link href="/guides" className={styles.button} style={{ 
            backgroundColor: 'transparent',
            color: 'var(--color-primary)',
            border: '2px solid var(--color-primary)',
            marginLeft: '1rem'
          }}>
            Learn More Tips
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
    </main>
  );
}
