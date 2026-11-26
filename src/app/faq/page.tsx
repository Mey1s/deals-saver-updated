import Link from 'next/link';
import styles from '../content.module.css';
import { SITE } from '@/lib/site';
import { LEGAL, LEGAL_MAILTO } from '@/lib/legal';

export const metadata = {
  title: 'FAQ',
  description: `Answers about ${SITE.name}: where deals come from, how often prices are checked, price history, and how the site makes money.`,
};

const FAQS: { section: string; items: { q: string; a: string }[] }[] = [
  {
    section: 'About the deals',
    items: [
      {
        q: `What is ${SITE.name}?`,
        a: `${SITE.name} is a free website that lists discounted products from Amazon.com, re-checks their prices every day, and records each product's price over time so you can judge whether a discount is worth it.`,
      },
      {
        q: 'Where do the deals come from?',
        a: "Mostly from Amazon's official product API: every day we search a set of categories for items selling at least 20% below Amazon's list price. Some products are added by hand. We only list Amazon.com products.",
      },
      {
        q: 'How often are prices updated?',
        a: 'Every product is re-checked at least once every 24 hours. Each product page shows when its price was last confirmed. Products that are no longer available, or that we could not confirm within 24 hours, are hidden.',
      },
      {
        q: 'Why is the price on Amazon different from the one on your site?',
        a: 'Amazon can change prices at any moment, and prices sometimes depend on the seller, size or color you pick. Our price is the one Amazon showed at the time printed under it; the price on Amazon at checkout is the one that applies.',
      },
      {
        q: 'Is a big "% off" always a good deal?',
        a: "Not necessarily. The percentage compares the current price with Amazon's list price, which can be higher than what the product usually sells for. Check the price history on the product page: a deal is strongest when today's price is at or near the lowest price we've tracked.",
      },
    ],
  },
  {
    section: 'Price history and our notes',
    items: [
      {
        q: 'What does "Lowest tracked" mean?',
        a: 'It is the lowest price we have recorded ourselves since we started tracking that product (shown as "Tracking since"). It is not an all-time low: a product we have only tracked for a week has a short history.',
      },
      {
        q: 'What is "Our take"?',
        a: 'A short note we wrote ourselves on some products: whether the discount looks genuine, who the product suits, and what to compare it with. The "From the Amazon listing" section is the description from Amazon, not our opinion.',
      },
      {
        q: 'Do you test the products?',
        a: 'Not as a rule. If we have used a product ourselves, the "Our take" note says so. Otherwise our notes are based on the price history, the listing and comparable products.',
      },
    ],
  },
  {
    section: 'Buying and money',
    items: [
      {
        q: 'Is it free? Do I need an account?',
        a: 'Yes, it is free, and there are no accounts. You simply browse and, if you like a deal, buy it on Amazon.',
      },
      {
        q: 'How does the site make money?',
        a: 'As an Amazon Associate we earn from qualifying purchases made through our links, and the site shows labelled Google ads. Neither adds anything to the price you pay.',
      },
      {
        q: 'Do brands pay to be listed?',
        a: 'No. We do not accept payment to list or rank products. Automatically found deals are selected by fixed rules (category and size of discount).',
      },
      {
        q: 'Who handles orders, returns and delivery?',
        a: 'Amazon, or the seller named on Amazon. We never take payment or handle orders, so returns and delivery follow Amazon\'s usual policies.',
      },
    ],
  },
  {
    section: 'Privacy and contact',
    items: [
      {
        q: 'What data do you collect?',
        a: 'Very little: anonymous usage statistics and advertising cookies, according to your cookie choices. You can change those any time with "Cookie settings" in the footer. The Privacy Policy has the details.',
      },
      {
        q: 'I found a wrong price or a broken link. What should I do?',
        a: `Email ${LEGAL.email} with the product link and we will check it.`,
      },
    ],
  },
];

export default function FAQPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.flatMap((s) => s.items).map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <div className={styles.container}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h1 className={styles.pageTitle}>Frequently asked questions</h1>

          <div className={styles.pageContent}>
            {FAQS.map((section, index) => (
              <div key={section.section}>
                {index > 0 && <div className={styles.sectionDivider}></div>}
                <h2>{section.section}</h2>
                {section.items.map((item) => (
                  <div key={item.q}>
                    <h3>{item.q}</h3>
                    <p>{item.a}</p>
                  </div>
                ))}
              </div>
            ))}

            <div className={styles.sectionDivider}></div>
            <p>
              Still have a question? Email <a href={LEGAL_MAILTO}>{LEGAL.email}</a>, or read{' '}
              <Link href="/how-it-works">how {SITE.name} works</Link>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
