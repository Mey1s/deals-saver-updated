import Link from 'next/link';
import styles from '../page.module.css';

export const metadata = {
  title: 'Frequently Asked Questions | Deals-Saver Help Center',
  description: 'Find answers to common questions about Deals-Saver, our deal verification process, how to save money, and shopping tips.',
  keywords: 'FAQ, help, deals, shopping questions, savings tips, deal verification',
};

export default function FAQPage() {
  const faqCategories = [
    {
      title: "Getting Started",
      questions: [
        {
          question: "What is Deals-Saver and how does it work?",
          answer: "Deals-Saver is a free platform that finds, verifies, and curates the best deals from thousands of retailers. Our team of experts and advanced algorithms work 24/7 to discover genuine savings opportunities and present them in an easy-to-browse format. We earn small commissions from retailers when you make purchases through our links, which keeps our service free for you."
        },
        {
          question: "Is Deals-Saver really free to use?",
          answer: "Yes, absolutely! Deals-Saver is completely free for all users. We don't charge any membership fees, subscription costs, or hidden charges. Our revenue comes from affiliate commissions paid by retailers when you make purchases through our verified links."
        },
        {
          question: "How do I find deals on Deals-Saver?",
          answer: "You can browse deals in several ways: visit our homepage for featured deals, use the search bar to find specific products, browse by category, or use our filters to narrow down results by discount percentage, price range, or retailer. You can also sign up for our newsletter to receive personalized deal alerts."
        },
        {
          question: "Do I need to create an account to use Deals-Saver?",
          answer: "No account is required to browse and use deals on Deals-Saver. However, creating a free account allows you to save favorite deals, set up personalized alerts, and receive tailored recommendations based on your shopping preferences."
        }
      ]
    },
    {
      title: "Deal Verification & Quality",
      questions: [
        {
          question: "How do you verify that deals are genuine?",
          answer: "Every deal goes through our rigorous 5-step verification process: 1) Automated discovery by our algorithms, 2) Price history analysis to confirm genuine discounts, 3) Manual review by our expert team, 4) Retailer legitimacy verification, and 5) Continuous monitoring for changes or expiration. We also check user reviews and product quality ratings."
        },
        {
          question: "What if a deal doesn't work or is expired?",
          answer: "If you encounter a deal that doesn't work as described, please report it to us immediately using the 'Report Issue' button on the deal page or contact our support team. We investigate all reports within 24 hours and remove any deals that don't meet our standards. We also provide alternative similar deals when possible."
        },
        {
          question: "How often are deals updated?",
          answer: "Our systems monitor deals in real-time. New deals are typically published within 15 minutes of discovery, and expired deals are removed immediately upon detection. Our platform processes millions of data points every hour to ensure you always see current, active deals."
        },
        {
          question: "Why do some deals show different prices when I click through?",
          answer: "Prices can change rapidly in online retail. While we update deals in real-time, there may be brief delays between price changes at retailers and updates on our platform. Additionally, some prices may vary based on your location, browser cookies, or membership status with the retailer."
        }
      ]
    },
    {
      title: "Shopping & Savings",
      questions: [
        {
          question: "How much money can I really save using Deals-Saver?",
          answer: "Savings vary depending on your shopping habits, but our users report average annual savings of $1,200-$2,500. Some of our most active users save even more by combining our deals with cashback offers, loyalty programs, and strategic timing of purchases during seasonal sales."
        },
        {
          question: "What's the best way to maximize my savings?",
          answer: "To maximize savings: 1) Set up deal alerts for items you need, 2) Check our seasonal shopping guides for optimal purchase timing, 3) Stack deals with cashback credit cards and apps, 4) Compare prices across multiple retailers, 5) Read our expert shopping guides for advanced techniques, and 6) Follow our newsletter for exclusive offers."
        },
        {
          question: "Are there any hidden costs when I buy through your links?",
          answer: "No, there are never any additional costs when you shop through our links. You pay the same price you would pay if you went directly to the retailer. In fact, sometimes our links provide exclusive discounts or coupon codes that aren't available elsewhere."
        },
        {
          question: "Can I return items I buy through Deals-Saver links?",
          answer: "Yes, all standard return policies apply to purchases made through our links. You have the same return rights and customer service access as any direct customer of the retailer. We recommend checking the specific return policy of each retailer before making large purchases."
        }
      ]
    },
    {
      title: "Technical & Account Issues",
      questions: [
        {
          question: "Why can't I see images or videos for some products?",
          answer: "Occasionally, images or videos may not load due to temporary technical issues or changes at the retailer's end. Try refreshing the page or clearing your browser cache. If the problem persists, you can still click through to the retailer's site to see full product details and images."
        },
        {
          question: "How do I set up deal alerts and notifications?",
          answer: "You can set up deal alerts by: 1) Creating a free account, 2) Going to your account settings, 3) Setting your preferences for categories, price ranges, and discount thresholds, 4) Choosing how often you want to receive emails (daily, weekly, or instant), and 5) Selecting specific brands or keywords to watch."
        },
        {
          question: "Is my personal information safe with Deals-Saver?",
          answer: "Yes, we take privacy and security very seriously. We use enterprise-grade encryption, never sell your personal data, and comply with all major privacy regulations including GDPR and CCPA. We only collect information necessary to provide our service and improve your experience. See our Privacy Policy for complete details."
        },
        {
          question: "How do I unsubscribe from emails?",
          answer: "You can unsubscribe from our emails in several ways: 1) Click the 'Unsubscribe' link at the bottom of any email, 2) Log into your account and adjust your email preferences, 3) Reply to any email with 'UNSUBSCRIBE' in the subject line, or 4) Contact our support team. We process unsubscribe requests immediately."
        }
      ]
    },
    {
      title: "Business & Partnerships",
      questions: [
        {
          question: "How does Deals-Saver make money?",
          answer: "We earn small affiliate commissions from retailers when you make purchases through our links. This commission comes from the retailer's marketing budget and doesn't add any cost to your purchase. This model allows us to keep our service completely free while maintaining editorial independence in our deal selection."
        },
        {
          question: "Do you accept paid placements or sponsored deals?",
          answer: "We maintain strict editorial independence. All deals are selected based on value to our users, not on commercial relationships. While we may occasionally feature sponsored content, it's always clearly labeled and doesn't influence our regular deal curation process."
        },
        {
          question: "Can retailers submit deals to be featured?",
          answer: "Retailers can suggest deals for consideration, but all submissions go through the same rigorous verification process as our automatically discovered deals. Being a partner doesn't guarantee deal placement - everything is evaluated based on genuine value to our users."
        },
        {
          question: "How can I contact Deals-Saver for business inquiries?",
          answer: "For business inquiries, partnership opportunities, or media requests, please email us at business@deals-saver.com. For general customer support, use support@deals-saver.com. We typically respond to business inquiries within 2-3 business days."
        }
      ]
    },
    {
      title: "Advanced Shopping Tips",
      questions: [
        {
          question: "When is the best time to buy different types of products?",
          answer: "Different products have optimal buying seasons: Electronics are cheapest during Black Friday and before new model releases; clothing goes on sale at season ends; home appliances are discounted during holiday weekends; and fitness equipment is cheapest in late January. Check our seasonal shopping guide for a complete calendar."
        },
        {
          question: "How can I avoid fake deals and pricing tricks?",
          answer: "Red flags include: unrealistic discounts (90%+ off name brands), fake countdown timers, inflated 'original' prices, pressure tactics like 'only 2 left,' and poor website quality. Always check price history, compare across retailers, and trust your instincts. Our verification process helps filter out these fake deals."
        },
        {
          question: "What tools do you recommend for price tracking?",
          answer: "We recommend: CamelCamelCamel for Amazon price history, Honey for automatic coupon codes, Capital One Shopping for price comparisons, Rakuten for cashback, and Keepa browser extension for inline price tracking. These tools complement our curated deals and help you make informed decisions."
        },
        {
          question: "How do I stack multiple discounts for maximum savings?",
          answer: "To stack discounts effectively: 1) Start with the best base deal, 2) Apply store coupons or promo codes, 3) Use a cashback credit card, 4) Shop through cashback portals like Rakuten, 5) Use manufacturer rebates, and 6) Check for additional loyalty program benefits. Some of our users achieve 40%+ total savings through stacking."
        }
      ]
    }
  ];

  return (
    <main className={styles.container}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Frequently Asked Questions</h1>
            <p className={styles.heroDescription}>
              Find answers to common questions about Deals-Saver, saving money, and smart shopping strategies.
            </p>
          </div>
        </div>
        <div className={styles.heroBackground}></div>
      </section>

      {/* FAQ Categories */}
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          {faqCategories.map((category, categoryIndex) => (
            <div key={categoryIndex} style={{ marginBottom: '4rem' }}>
              <h2 style={{ 
                fontSize: '2rem', 
                fontWeight: '700', 
                marginBottom: '2rem',
                color: 'var(--color-heading)',
                borderBottom: '3px solid var(--color-primary)',
                paddingBottom: '0.5rem'
              }}>
                {category.title}
              </h2>
              
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {category.questions.map((faq, faqIndex) => (
                  <div
                    key={faqIndex}
                    style={{
                      backgroundColor: 'var(--color-card-background)',
                      borderRadius: '0.5rem',
                      padding: '2rem',
                      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                    }}
                  >
                    <h3 style={{
                      fontSize: '1.25rem',
                      fontWeight: '600',
                      marginBottom: '1rem',
                      color: 'var(--color-primary)',
                      lineHeight: '1.4'
                    }}>
                      {faq.question}
                    </h3>
                    <p style={{
                      lineHeight: '1.7',
                      color: 'var(--color-text)',
                      margin: 0
                    }}>
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Questions */}
      <section style={{ 
        padding: '4rem 1rem', 
        backgroundColor: 'var(--color-background-secondary)' 
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className={styles.sectionTitle}>Most Popular Questions This Week</h2>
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
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>How can I tell if a deal is really good?</h3>
              <p style={{ marginBottom: '1rem', lineHeight: '1.6' }}>
                Check the price history, compare across multiple retailers, and look for our verification badges. 
                Genuine deals are typically within 10-20% of the historical lowest price.
              </p>
              <Link href="/guides/deal-hunting-basics" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
                Read our complete guide →
              </Link>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>When should I buy electronics?</h3>
              <p style={{ marginBottom: '1rem', lineHeight: '1.6' }}>
                Black Friday, Cyber Monday, and right before new model releases offer the best electronics deals. 
                Spring and fall also see major sales events.
              </p>
              <Link href="/guides/seasonal-shopping-calendar" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
                View seasonal calendar →
              </Link>
            </div>
            
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-card-background)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>How do I avoid fake discount scams?</h3>
              <p style={{ marginBottom: '1rem', lineHeight: '1.6' }}>
                Watch for inflated "original" prices, pressure tactics, and unrealistic discounts. 
                Our verification process filters out these scams automatically.
              </p>
              <Link href="/guides/deal-hunting-basics#red-flags" style={{ color: 'var(--color-primary)', fontWeight: '600' }}>
                Learn the red flags →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Support */}
      <section className={styles.pageSection}>
        <div style={{ 
          maxWidth: '800px', 
          margin: '0 auto', 
          textAlign: 'center',
          padding: '3rem 2rem',
          backgroundColor: 'var(--color-card-background)',
          borderRadius: '1rem',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ marginBottom: '1rem' }}>Still Need Help?</h2>
          <p style={{ 
            fontSize: '1.125rem', 
            lineHeight: '1.7', 
            marginBottom: '2rem',
            color: 'var(--color-text-secondary)'
          }}>
            Our support team is here to help! We typically respond within 24 hours and are always happy to assist 
            with any questions about deals, savings strategies, or technical issues.
          </p>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            <div>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}>📧 Email Support</h3>
              <p style={{ fontSize: '0.9rem' }}>support@deals-saver.com</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Response within 24 hours</p>
            </div>
            
            <div>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}>💼 Business Inquiries</h3>
              <p style={{ fontSize: '0.9rem' }}>business@deals-saver.com</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Partnerships & media</p>
            </div>
            
            <div>
              <h3 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}>🔒 Privacy Questions</h3>
              <p style={{ fontSize: '0.9rem' }}>privacy@deals-saver.com</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Data & privacy concerns</p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link 
              href="/contact" 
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
              Contact Support
            </Link>
            
            <Link 
              href="/guides" 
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
              Browse Guides
            </Link>
          </div>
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
