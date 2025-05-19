import Image from 'next/image';
import Link from 'next/link';
import styles from '../page.module.css';

export const metadata = {
  title: 'About Deals-Saver | Your Trusted Deals Platform',
  description: 'Learn about Deals-Saver, our mission, values, and the team dedicated to bringing you the best deals online.',
};

export default function AboutPage() {
  return (
    <main className={styles.container}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>About Deals-Saver</h1>
            <p className={styles.heroDescription}>
              Your trusted platform for discovering the best deals online, bringing value to your shopping experience every day.
            </p>
          </div>
        </div>
        <div className={styles.heroBackground}></div>
      </section>

      {/* Mission Section */}
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <div className={styles.pageContent}>
            <h2 className={styles.sectionTitle}>Our Mission</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div>
                <p style={{ fontSize: '1.125rem', lineHeight: '1.75', marginBottom: '1.5rem' }}>
                  At Deals-Saver, our mission is simple: to connect shoppers with the best deals available online. We believe that everyone deserves access to quality products at affordable prices, and we work tirelessly to make that a reality.
                </p>
                <p style={{ fontSize: '1.125rem', lineHeight: '1.75', marginBottom: '1.5rem' }}>
                  Founded in 2022, Deals-Saver has quickly grown from a small startup to a trusted deals platform used by thousands of savvy shoppers daily. Our team of dedicated deal hunters scours the internet to bring you verified deals that offer genuine value.
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                <div style={{ 
                  padding: '1.5rem', 
                  borderRadius: '0.5rem', 
                  backgroundColor: 'var(--color-background-secondary)',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-primary)' }}>Trust</h3>
                  <p>We verify every deal to ensure authenticity and value.</p>
                </div>
                <div style={{ 
                  padding: '1.5rem', 
                  borderRadius: '0.5rem', 
                  backgroundColor: 'var(--color-background-secondary)',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-primary)' }}>Quality</h3>
                  <p>We focus on quality products and reputable retailers.</p>
                </div>
                <div style={{ 
                  padding: '1.5rem', 
                  borderRadius: '0.5rem', 
                  backgroundColor: 'var(--color-background-secondary)',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-primary)' }}>Community</h3>
                  <p>We build a community of smart shoppers sharing great finds.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section style={{ 
        padding: '3rem 1rem', 
        backgroundColor: 'var(--color-background-secondary)',
        transition: 'background-color 0.3s ease'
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
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              textAlign: 'center',
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <div style={{ 
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '3rem',
                height: '3rem',
                borderRadius: '9999px',
                backgroundColor: 'var(--color-primary)',
                marginBottom: '1rem',
                fontWeight: '700',
                fontSize: '1.5rem',
                color: 'var(--color-text)'
              }}>1</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-heading)' }}>We Find Deals</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>Our team and advanced algorithms continuously search for the best deals across thousands of retailers.</p>
            </div>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              textAlign: 'center',
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <div style={{ 
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '3rem',
                height: '3rem',
                borderRadius: '9999px',
                backgroundColor: 'var(--color-primary)',
                marginBottom: '1rem',
                fontWeight: '700',
                fontSize: '1.5rem',
                color: 'var(--color-text)'
              }}>2</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-heading)' }}>We Verify Quality</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>Each deal is manually reviewed to confirm it offers genuine value and comes from a reputable source.</p>
            </div>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              textAlign: 'center',
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <div style={{ 
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '3rem',
                height: '3rem',
                borderRadius: '9999px',
                backgroundColor: 'var(--color-primary)',
                marginBottom: '1rem',
                fontWeight: '700',
                fontSize: '1.5rem',
                color: 'var(--color-text)'
              }}>3</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-heading)' }}>You Save Money</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>Browse our curated selection of deals and save money on the products you love and need.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section style={{ padding: '4rem 1rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>Our Leadership Team</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '2rem',
            marginTop: '2rem'
          }}>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              textAlign: 'center',
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <div style={{ marginBottom: '1rem', position: 'relative' }}>
                <div style={{ 
                  width: '120px', 
                  height: '120px', 
                  borderRadius: '50%', 
                  overflow: 'hidden',
                  backgroundColor: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-text)',
                  fontSize: '3rem',
                  fontWeight: '700'
                }}>
                  SJ
                </div>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.25rem', color: 'var(--color-heading)' }}>Sarah Johnson</h3>
              <p style={{ color: 'var(--color-primary)', marginBottom: '1rem', fontWeight: '600' }}>CEO & Founder</p>
              <p style={{ color: 'var(--color-text-secondary)' }}>Former e-commerce executive with 15+ years of experience in the retail industry.</p>
            </div>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              textAlign: 'center',
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <div style={{ marginBottom: '1rem', position: 'relative' }}>
                <div style={{ 
                  width: '120px', 
                  height: '120px', 
                  borderRadius: '50%', 
                  overflow: 'hidden',
                  backgroundColor: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-text)',
                  fontSize: '3rem',
                  fontWeight: '700'
                }}>
                  MC
                </div>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.25rem', color: 'var(--color-heading)' }}>Michael Chen</h3>
              <p style={{ color: 'var(--color-primary)', marginBottom: '1rem', fontWeight: '600' }}>CTO</p>
              <p style={{ color: 'var(--color-text-secondary)' }}>Tech innovator with expertise in developing scalable platforms and AI-driven solutions.</p>
            </div>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              textAlign: 'center',
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <div style={{ marginBottom: '1rem', position: 'relative' }}>
                <div style={{ 
                  width: '120px', 
                  height: '120px', 
                  borderRadius: '50%', 
                  overflow: 'hidden',
                  backgroundColor: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-text)',
                  fontSize: '3rem',
                  fontWeight: '700'
                }}>
                  DR
                </div>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.25rem', color: 'var(--color-heading)' }}>David Rodriguez</h3>
              <p style={{ color: 'var(--color-primary)', marginBottom: '1rem', fontWeight: '600' }}>Chief Deal Officer</p>
              <p style={{ color: 'var(--color-text-secondary)' }}>Retail partnerships expert who ensures we bring you only the most valuable deals.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section style={{ 
        padding: '4rem 1rem', 
        backgroundColor: 'var(--color-background-secondary)',
        transition: 'background-color 0.3s ease'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>Why Choose Deals-Saver?</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '2rem',
            marginTop: '2rem'
          }}>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-heading)' }}>100% Verified Deals</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>Every deal on our platform is manually verified by our team to ensure it's genuine and offers real value.</p>
            </div>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-heading)' }}>User Reviews & Ratings</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>See what other shoppers think about each deal with our transparent review system.</p>
            </div>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-heading)' }}>Secure & Private</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>Your privacy matters to us. We employ industry-leading security measures to keep your data safe.</p>
            </div>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--color-heading)' }}>Customer Support</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>Our dedicated support team is ready to help you with any questions or concerns.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '4rem 1rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>What Our Users Say</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '2rem',
            marginTop: '2rem'
          }}>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <div style={{ 
                color: 'var(--color-primary)', 
                fontSize: '1.5rem', 
                marginBottom: '1rem' 
              }}>★★★★★</div>
              <p style={{ 
                color: 'var(--color-text-secondary)', 
                fontSize: '1.125rem', 
                fontStyle: 'italic', 
                marginBottom: '1.5rem',
                lineHeight: '1.75'
              }}>
                "Deals-Saver has saved me hundreds of dollars on essential purchases. The deals are always legitimate and the site is so easy to use!"
              </p>
              <p style={{ 
                color: 'var(--color-text-secondary)', 
                fontWeight: '600'
              }}>- Emma S., Premium Member</p>
            </div>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <div style={{ 
                color: 'var(--color-primary)', 
                fontSize: '1.5rem', 
                marginBottom: '1rem' 
              }}>★★★★★</div>
              <p style={{ 
                color: 'var(--color-text-secondary)', 
                fontSize: '1.125rem', 
                fontStyle: 'italic', 
                marginBottom: '1.5rem',
                lineHeight: '1.75'
              }}>
                "I love how Deals-Saver filters out the noise and only shows deals that are actually worth my time. Trustworthy and reliable!"
              </p>
              <p style={{ 
                color: 'var(--color-text-secondary)', 
                fontWeight: '600'
              }}>- James T., Regular User</p>
            </div>
            <div style={{ 
              padding: '2rem', 
              borderRadius: '0.5rem', 
              backgroundColor: 'var(--color-card-background)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            }}>
              <div style={{ 
                color: 'var(--color-primary)', 
                fontSize: '1.5rem', 
                marginBottom: '1rem' 
              }}>★★★★★</div>
              <p style={{ 
                color: 'var(--color-text-secondary)', 
                fontSize: '1.125rem', 
                fontStyle: 'italic', 
                marginBottom: '1.5rem',
                lineHeight: '1.75'
              }}>
                "As someone who shops online frequently, Deals-Saver has become my go-to platform for finding quality deals. Their verification process gives me peace of mind."
              </p>
              <p style={{ 
                color: 'var(--color-text-secondary)', 
                fontWeight: '600'
              }}>- Maria L., New Member</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <h2 className={styles.ctaTitle}>Join Our Community of Smart Shoppers</h2>
        <p className={styles.ctaDescription}>
          Never miss a deal again. Sign up for our newsletter to receive personalized deal alerts and exclusive offers.
        </p>
        <div className={styles.buttonContainer}>
          <Link href="/" className={styles.button}>
            Start Saving Today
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
