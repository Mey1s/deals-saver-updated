import Link from 'next/link';
import Image from 'next/image';
import styles from '../../content.module.css';

export const metadata = {
  title: 'The complete guide to deal hunting',
  description: 'Master the art of finding genuine deals and avoiding fake discounts. Learn the insider secrets that professional deal hunters use to save thousands.',
  keywords: 'deal hunting, fake deals, genuine discounts, price comparison, shopping tips',
};

export default function DealHuntingBasicsPage() {
  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>The Complete Guide to Deal Hunting</h1>
            <p className={styles.heroDescription}>
              Master the art of finding genuine deals and avoiding fake discounts. 
              Learn the insider secrets that professional deal hunters use.
            </p>
            <div style={{ marginTop: '1rem', fontSize: '1rem', opacity: 0.8 }}>
              📖 8 minute read • Beginner Level • Updated Daily
            </div>
          </div>
        </div>
        <div className={styles.heroBackground}></div>
      </section>

      {/* Article Content */}
      <article className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <div className={styles.pageContent} style={{ maxWidth: '800px', margin: '0 auto' }}>
            
            {/* Table of Contents */}
            <div style={{ 
              padding: '2rem', 
              backgroundColor: 'var(--color-background-secondary)', 
              borderRadius: '0.5rem',
              marginBottom: '3rem'
            }}>
              <h2 style={{ marginBottom: '1rem' }}>What You'll Learn</h2>
              <ul style={{ lineHeight: '1.8' }}>
                <li><a href="#recognize-fake-deals" style={{ color: 'var(--color-primary)' }}>How to Recognize Fake Deals</a></li>
                <li><a href="#price-history" style={{ color: 'var(--color-primary)' }}>Understanding Price History</a></li>
                <li><a href="#best-tools" style={{ color: 'var(--color-primary)' }}>Best Deal-Finding Tools</a></li>
                <li><a href="#timing-strategy" style={{ color: 'var(--color-primary)' }}>Strategic Timing for Purchases</a></li>
                <li><a href="#red-flags" style={{ color: 'var(--color-primary)' }}>Red Flags to Avoid</a></li>
                <li><a href="#advanced-techniques" style={{ color: 'var(--color-primary)' }}>Advanced Deal-Hunting Techniques</a></li>
              </ul>
            </div>

            {/* Introduction */}
            <div style={{ marginBottom: '3rem' }}>
              <p style={{ fontSize: '1.2rem', lineHeight: '1.8', marginBottom: '2rem' }}>
                In today's world of endless sales and "limited-time offers," finding genuine deals has become both an art and a science. 
                This comprehensive guide will teach you everything you need to know to become a savvy deal hunter who never falls for fake discounts again.
              </p>
              
              <div style={{ 
                padding: '1.5rem', 
                backgroundColor: 'var(--color-card-background)', 
                borderLeft: '4px solid var(--color-primary)',
                borderRadius: '0 0.5rem 0.5rem 0',
                marginBottom: '2rem'
              }}>
                <h3 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}>💡 Pro Tip</h3>
                <p>The average person can save $1,200+ per year just by learning to identify genuine deals versus marketing tricks. Let's get started!</p>
              </div>
            </div>

            {/* Section 1: Recognize Fake Deals */}
            <section id="recognize-fake-deals" style={{ marginBottom: '3rem' }}>
              <h2 style={{ color: 'var(--color-heading)', marginBottom: '1.5rem' }}>1. How to Recognize Fake Deals</h2>
              
              <h3 style={{ marginBottom: '1rem' }}>The "Fake Original Price" Trick</h3>
              <p style={{ marginBottom: '1.5rem', lineHeight: '1.7' }}>
                Many retailers inflate the "original price" to make their discount look better. A product might show "Originally $100, Now $50!" 
                but the item was never actually sold at $100. Here's how to spot this:
              </p>
              
              <ul style={{ marginBottom: '2rem', lineHeight: '1.7' }}>
                <li><strong>Check price history:</strong> Use tools like CamelCamelCamel or Keepa to see actual price trends</li>
                <li><strong>Compare across retailers:</strong> If only one store has such a high "original price," it's suspicious</li>
                <li><strong>Look for crossed-out prices:</strong> Be extra cautious when prices are dramatically crossed out</li>
              </ul>

              <h3 style={{ marginBottom: '1rem' }}>Flash Sale Pressure Tactics</h3>
              <p style={{ marginBottom: '1.5rem', lineHeight: '1.7' }}>
                "Only 2 hours left!" or "Limited stock!" messages are often fake urgency. Real deals don't need aggressive countdown timers.
              </p>

              <div style={{ 
                padding: '1.5rem', 
                backgroundColor: 'var(--tag-soft)', 
                borderRadius: '0.5rem',
                marginBottom: '2rem'
              }}>
                <h4 style={{ color: 'var(--tag)', marginBottom: '0.5rem' }}>🚩 Red Flag Example</h4>
                <p style={{ margin: 0 }}>
                  A product shows "90% OFF - WAS $500, NOW $50" but checking price history reveals it's been $50 for months. 
                  The $500 price never existed.
                </p>
              </div>
            </section>

            {/* Section 2: Price History */}
            <section id="price-history" style={{ marginBottom: '3rem' }}>
              <h2 style={{ color: 'var(--color-heading)', marginBottom: '1.5rem' }}>2. Understanding Price History</h2>
              
              <p style={{ marginBottom: '1.5rem', lineHeight: '1.7' }}>
                Price history is your best friend in deal hunting. It shows you the actual price patterns of products over time, 
                revealing when discounts are genuine and when they're just marketing tricks.
              </p>

              <h3 style={{ marginBottom: '1rem' }}>Essential Price Tracking Tools</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                gap: '1.5rem',
                marginBottom: '2rem'
              }}>
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  borderRadius: '0.5rem',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  <h4 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}>CamelCamelCamel</h4>
                  <p>Free Amazon price tracking with detailed historical charts and price drop alerts.</p>
                </div>
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  borderRadius: '0.5rem',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  <h4 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}>Keepa</h4>
                  <p>Browser extension that shows price history directly on product pages.</p>
                </div>
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  borderRadius: '0.5rem',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  <h4 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}>Honey</h4>
                  <p>Automatically applies coupon codes and shows price tracking for multiple stores.</p>
                </div>
              </div>

              <h3 style={{ marginBottom: '1rem' }}>Reading Price Charts Like a Pro</h3>
              <ul style={{ marginBottom: '2rem', lineHeight: '1.7' }}>
                <li><strong>Look for the lowest historical price:</strong> A good deal should be within 10-20% of the all-time low</li>
                <li><strong>Check seasonal patterns:</strong> Many items have predictable price cycles</li>
                <li><strong>Avoid artificial spikes:</strong> If the price jumps up right before a "sale," it's likely fake</li>
                <li><strong>Consider the timeframe:</strong> At least 3-6 months of data gives a reliable picture</li>
              </ul>
            </section>

            {/* Section 3: Best Tools */}
            <section id="best-tools" style={{ marginBottom: '3rem' }}>
              <h2 style={{ color: 'var(--color-heading)', marginBottom: '1.5rem' }}>3. Best Deal-Finding Tools</h2>
              
              <h3 style={{ marginBottom: '1rem' }}>Browser Extensions (Essential)</h3>
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  borderRadius: '0.5rem',
                  marginBottom: '1rem'
                }}>
                  <h4 style={{ color: 'var(--color-primary)' }}>Honey</h4>
                  <p><strong>What it does:</strong> Automatically finds and applies coupon codes at checkout</p>
                  <p><strong>Best for:</strong> Online shopping across thousands of stores</p>
                  <p><strong>Pro tip:</strong> Always let Honey search even if you have a coupon - it might find a better one</p>
                </div>
                
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  borderRadius: '0.5rem',
                  marginBottom: '1rem'
                }}>
                  <h4 style={{ color: 'var(--color-primary)' }}>Capital One Shopping</h4>
                  <p><strong>What it does:</strong> Compares prices across retailers and finds better deals</p>
                  <p><strong>Best for:</strong> Making sure you're getting the best price available</p>
                  <p><strong>Pro tip:</strong> Shows you if the same item is cheaper elsewhere before you checkout</p>
                </div>
              </div>

              <h3 style={{ marginBottom: '1rem' }}>Mobile Apps</h3>
              <ul style={{ marginBottom: '2rem', lineHeight: '1.7' }}>
                <li><strong>Flipp:</strong> Browse store flyers and find the best local deals</li>
                <li><strong>Ibotta:</strong> Earn cashback on purchases you're already making</li>
                <li><strong>Checkout 51:</strong> Additional cashback offers that stack with other deals</li>
                <li><strong>Rakuten:</strong> Cashback from thousands of online stores</li>
              </ul>
            </section>

            {/* Section 4: Timing Strategy */}
            <section id="timing-strategy" style={{ marginBottom: '3rem' }}>
              <h2 style={{ color: 'var(--color-heading)', marginBottom: '1.5rem' }}>4. Strategic Timing for Purchases</h2>
              
              <h3 style={{ marginBottom: '1rem' }}>Annual Sale Calendar</h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
                gap: '1.5rem',
                marginBottom: '2rem'
              }}>
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  borderRadius: '0.5rem'
                }}>
                  <h4 style={{ color: 'var(--color-primary)' }}>January - March</h4>
                  <ul>
                    <li>Fitness equipment (New Year resolutions)</li>
                    <li>Winter clothing clearance</li>
                    <li>Home appliances</li>
                    <li>Tax preparation software</li>
                  </ul>
                </div>
                
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  borderRadius: '0.5rem'
                }}>
                  <h4 style={{ color: 'var(--color-primary)' }}>April - June</h4>
                  <ul>
                    <li>Spring cleaning supplies</li>
                    <li>Vacation packages</li>
                    <li>Outdoor furniture</li>
                    <li>Graduation gifts</li>
                  </ul>
                </div>
                
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  borderRadius: '0.5rem'
                }}>
                  <h4 style={{ color: 'var(--color-primary)' }}>July - September</h4>
                  <ul>
                    <li>Back-to-school supplies</li>
                    <li>Summer clothing clearance</li>
                    <li>Pool and patio items</li>
                    <li>School and office supplies</li>
                  </ul>
                </div>
                
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--color-card-background)',
                  borderRadius: '0.5rem'
                }}>
                  <h4 style={{ color: 'var(--color-primary)' }}>October - December</h4>
                  <ul>
                    <li>Black Friday/Cyber Monday</li>
                    <li>Holiday decorations (after holidays)</li>
                    <li>Electronics and tech</li>
                    <li>Winter gear and clothing</li>
                  </ul>
                </div>
              </div>

              <div style={{ 
                padding: '1.5rem', 
                backgroundColor: 'var(--color-card-background)', 
                borderLeft: '4px solid var(--color-primary)',
                borderRadius: '0 0.5rem 0.5rem 0',
                marginBottom: '2rem'
              }}>
                <h3 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}>💡 Timing Pro Tips</h3>
                <ul style={{ margin: 0 }}>
                  <li>Buy seasonal items at the end of their season for 50-80% off</li>
                  <li>Major appliances go on sale during holiday weekends</li>
                  <li>Electronics see price drops before new model releases</li>
                  <li>Clothing clearance happens at the beginning and end of seasons</li>
                </ul>
              </div>
            </section>

            {/* Section 5: Red Flags */}
            <section id="red-flags" style={{ marginBottom: '3rem' }}>
              <h2 style={{ color: 'var(--color-heading)', marginBottom: '1.5rem' }}>5. Red Flags to Avoid</h2>
              
              <div style={{ 
                display: 'grid', 
                gap: '1.5rem',
                marginBottom: '2rem'
              }}>
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--tag-soft)',
                  borderRadius: '0.5rem',
                  borderLeft: '4px solid #d32f2f'
                }}>
                  <h4 style={{ color: 'var(--tag)', marginBottom: '0.5rem' }}>🚩 Fake Urgency</h4>
                  <p>"Only 3 left in stock!" that never changes, or countdown timers that reset when you refresh the page.</p>
                </div>
                
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--tag-soft)',
                  borderRadius: '0.5rem',
                  borderLeft: '4px solid #d32f2f'
                }}>
                  <h4 style={{ color: 'var(--tag)', marginBottom: '0.5rem' }}>🚩 Impossible Discounts</h4>
                  <p>90%+ discounts on name-brand items are almost always fake or indicate counterfeit products.</p>
                </div>
                
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--tag-soft)',
                  borderRadius: '0.5rem',
                  borderLeft: '4px solid #d32f2f'
                }}>
                  <h4 style={{ color: 'var(--tag)', marginBottom: '0.5rem' }}>🚩 No Return Policy</h4>
                  <p>Legitimate deals still come with reasonable return policies. "All sales final" on big discounts is suspicious.</p>
                </div>
                
                <div style={{ 
                  padding: '1.5rem', 
                  backgroundColor: 'var(--tag-soft)',
                  borderRadius: '0.5rem',
                  borderLeft: '4px solid #d32f2f'
                }}>
                  <h4 style={{ color: 'var(--tag)', marginBottom: '0.5rem' }}>🚩 Poor Website Quality</h4>
                  <p>Typos, broken links, and unprofessional design often indicate scam sites offering fake deals.</p>
                </div>
              </div>
            </section>

            {/* Section 6: Advanced Techniques */}
            <section id="advanced-techniques" style={{ marginBottom: '3rem' }}>
              <h2 style={{ color: 'var(--color-heading)', marginBottom: '1.5rem' }}>6. Advanced Deal-Hunting Techniques</h2>
              
              <h3 style={{ marginBottom: '1rem' }}>Price Mistake Hunting</h3>
              <p style={{ marginBottom: '1.5rem', lineHeight: '1.7' }}>
                Sometimes retailers make genuine pricing errors that result in incredible deals. Here's how to find and capitalize on them ethically:
              </p>
              
              <ul style={{ marginBottom: '2rem', lineHeight: '1.7' }}>
                <li><strong>Follow deal communities:</strong> Reddit's r/deals, Slickdeals, and DealNews often spot pricing errors first</li>
                <li><strong>Set up alerts:</strong> Use price tracking tools to alert you to unusual price drops</li>
                <li><strong>Act quickly:</strong> Price mistakes are usually corrected within hours</li>
                <li><strong>Be ethical:</strong> Don't abuse obvious errors or buy excessive quantities</li>
              </ul>

              <h3 style={{ marginBottom: '1rem' }}>Cashback Stacking</h3>
              <p style={{ marginBottom: '1.5rem', lineHeight: '1.7' }}>
                Combine multiple forms of savings for maximum effect:
              </p>
              
              <ol style={{ marginBottom: '2rem', lineHeight: '1.7' }}>
                <li><strong>Start with a cashback credit card</strong> (1-5% back)</li>
                <li><strong>Shop through a cashback portal</strong> like Rakuten (1-10% back)</li>
                <li><strong>Use store-specific rewards programs</strong> (varies)</li>
                <li><strong>Apply coupon codes</strong> at checkout</li>
                <li><strong>Submit receipts to cashback apps</strong> like Ibotta</li>
              </ol>

              <div style={{ 
                padding: '1.5rem', 
                backgroundColor: 'var(--save-soft)',
                borderRadius: '0.5rem',
                marginBottom: '2rem'
              }}>
                <h4 style={{ color: 'var(--save)', marginBottom: '0.5rem' }}>✅ Real Example</h4>
                <p style={{ margin: 0 }}>
                  Buying a $100 item: 2% cashback credit card ($2) + 5% Rakuten ($5) + 10% store coupon ($10) + $2 Ibotta cashback = $19 in savings for a final cost of $81.
                </p>
              </div>
            </section>

            {/* Conclusion */}
            <section style={{ marginBottom: '3rem' }}>
              <h2 style={{ color: 'var(--color-heading)', marginBottom: '1.5rem' }}>Start Your Deal-Hunting Journey</h2>
              
              <p style={{ marginBottom: '1.5rem', lineHeight: '1.7' }}>
                Becoming a skilled deal hunter takes practice, but the techniques in this guide will immediately improve your ability to find genuine savings. 
                Remember: the best deal is on something you actually need at a price that fits your budget.
              </p>
              
              <div style={{ 
                padding: '2rem', 
                backgroundColor: 'var(--color-card-background)',
                borderRadius: '0.5rem',
                textAlign: 'center'
              }}>
                <h3 style={{ marginBottom: '1rem' }}>Ready to Find Real Deals?</h3>
                <p style={{ marginBottom: '1.5rem' }}>
                  Put these techniques to work with our curated collection of verified deals.
                </p>
                <Link 
                  href="/products" 
                  style={{
                    display: 'inline-block',
                    padding: '1rem 2rem',
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--tag-ink)',
                    borderRadius: '0.5rem',
                    textDecoration: 'none',
                    fontWeight: '600',
                    transition: 'transform 0.3s ease'
                  }}
                >
                  Browse Current Deals →
                </Link>
              </div>
            </section>
          </div>
        </div>
      </article>

      {/* Navigation */}
      <section style={{ padding: '2rem 1rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '800px', margin: '0 auto' }}>
          <Link href="/guides" style={{ 
            color: 'var(--color-primary)', 
            textDecoration: 'none',
            fontWeight: '600'
          }}>
            ← All Guides
          </Link>
          <Link href="/products?sortBy=discount-desc" style={{ 
            color: 'var(--color-primary)', 
            textDecoration: 'none',
            fontWeight: '600'
          }}>
            Browse today's biggest deals →
          </Link>
        </div>
      </section>
    </div>
  );
}
