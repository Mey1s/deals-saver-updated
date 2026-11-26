import Link from 'next/link';
import styles from '../content.module.css';
import { SITE } from '@/lib/site';
import { LEGAL, LEGAL_MAILTO } from '@/lib/legal';

export const metadata = {
  title: 'How it works',
  description: `Where ${SITE.name} deals come from, how often prices are re-checked, how to read our price history, and how the site makes money.`,
};

const Divider = () => <div className={styles.sectionDivider}></div>;

export default function HowItWorksPage() {
  const name = SITE.name;

  return (
    <div className={styles.container}>
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h1 className={styles.pageTitle}>How {name} works</h1>

          <div className={styles.pageContent}>
            <p>
              {name} lists discounted products from Amazon.com and keeps checking their prices, so you can see at a glance
              whether a deal is still live and whether today&apos;s price is actually low. Here is exactly what happens behind
              each listing, including what we don&apos;t do.
            </p>

            <Divider />

            <h2>1. Where the deals come from</h2>
            <p>
              Most deals are found automatically through Amazon&apos;s official product API. Every day we search a fixed set
              of shopping categories for items Amazon is selling at least 20% below its own list price, and only keep
              items that have a buyable offer and real product photos. Some products are added by hand when we spot a
              price drop worth sharing.
            </p>
            <p>We only list Amazon.com products, in US dollars. We don&apos;t list other stores, coupons or cashback offers.</p>

            <Divider />

            <h2>2. Prices are re-checked every day</h2>
            <p>
              Every product on the site is re-checked against Amazon at least once every 24 hours. When we re-check a
              product:
            </p>
            <ul>
              <li>the price, list price and discount are updated to what Amazon shows at that moment;</li>
              <li>if the product is no longer available, or an automatically found deal has dropped below 20% off, it is hidden;</li>
              <li>if we can&apos;t confirm a price within 24 hours, the product is hidden until we can.</li>
            </ul>
            <p>
              Each product page shows the exact time its price was last confirmed. Amazon can change a price at any time,
              so the price on Amazon when you buy is the one that counts.
            </p>

            <Divider />

            <h2>3. Price history: is it really a deal?</h2>
            <p>
              A &ldquo;40% off&rdquo; label compares the current price with Amazon&apos;s list price, and list prices are
              sometimes higher than anything the product normally sells for. That is why we record each product&apos;s
              price every day and show it as a chart on the product page, together with:
            </p>
            <ul>
              <li>
                <strong>Lowest tracked:</strong> the lowest price we have seen ourselves.
              </li>
              <li>
                <strong>Highest tracked:</strong> the highest price we have seen.
              </li>
              <li>
                <strong>Tracking since:</strong> how long we have been watching it. A short history tells you less.
              </li>
            </ul>
            <p>
              <strong>How to read it:</strong> a deal is strongest when the current price is at or near the lowest tracked
              price. If the product was cheaper a few weeks ago, it may be worth waiting. Our{' '}
              <Link href="/guides/deal-hunting-basics">deal-hunting guide</Link> goes into more detail.
            </p>

            <Divider />

            <h2>4. &ldquo;Our take&rdquo; notes</h2>
            <p>
              Some product pages carry a short &ldquo;Our take&rdquo; note that we wrote ourselves: whether the discount
              looks genuine, who the product suits, and what to compare it with. The &ldquo;From the Amazon listing&rdquo;
              section below it is the manufacturer&apos;s description as shown on Amazon, not our opinion.
            </p>

            <Divider />

            <h2>5. What we don&apos;t do</h2>
            <ul>
              <li>We don&apos;t sell anything. You always buy on Amazon, from Amazon or the seller named there.</li>
              <li>We don&apos;t test products ourselves unless an &ldquo;Our take&rdquo; note says so.</li>
              <li>We don&apos;t have user accounts and don&apos;t ask you to sign up for anything.</li>
              <li>We don&apos;t accept payment from brands or sellers to list or rank a product.</li>
            </ul>

            <Divider />

            <h2>6. How {name} makes money</h2>
            <p>
              As an Amazon Associate we earn from qualifying purchases: if you buy through one of our links, Amazon pays us
              a small commission. The site also shows clearly labelled advertising from Google. Neither changes the price
              you pay. Automatically found deals are chosen by fixed rules (category and size of discount), not by how
              much commission a product pays.
            </p>

            <Divider />

            <h2>Questions or a wrong price?</h2>
            <p>
              If a price or listing looks wrong, email us at <a href={LEGAL_MAILTO}>{LEGAL.email}</a> with the product link and
              we&apos;ll look into it. More answers are in the <Link href="/faq">FAQ</Link>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
