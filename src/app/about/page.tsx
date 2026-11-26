import Link from 'next/link';
import styles from '../content.module.css';
import { SITE } from '@/lib/site';
import { LEGAL, LEGAL_MAILTO } from '@/lib/legal';

export const metadata = {
  title: 'About',
  description: `Why ${SITE.name} exists, what it does differently, and how to reach us.`,
};

const Divider = () => <div className={styles.sectionDivider}></div>;

export default function AboutPage() {
  const name = SITE.name;

  return (
    <div className={styles.container}>
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h1 className={styles.pageTitle}>About {name}</h1>

          <div className={styles.pageContent}>
            <p>
              {name} is an independent website that collects Amazon price drops in one place and checks them every day, so
              you can see quickly what is discounted right now and whether the discount is worth acting on.
            </p>

            <Divider />

            <h2>Why it exists</h2>
            <p>
              Online &ldquo;deals&rdquo; are noisy. A product can show &ldquo;50% off&rdquo; while costing the same as it did
              last month, because the list price it&apos;s compared with was never the real price. Deal lists also go stale
              fast: by the time you click, the offer has often ended.
            </p>
            <p>{name} is built around fixing those two problems:</p>
            <ul>
              <li>
                <strong>Freshness.</strong> Every listed product is re-checked against Amazon at least once a day, and
                anything that has ended or can&apos;t be confirmed is taken down.
              </li>
              <li>
                <strong>Context.</strong> We record each product&apos;s price every day and show the history on its page,
                with the lowest price we&apos;ve tracked, so you can compare today&apos;s price with what it actually sold for.
              </li>
              <li>
                <strong>Our own notes.</strong> Where we have something useful to add, a short &ldquo;Our take&rdquo; note
                says whether the discount looks genuine and who the product is for.
              </li>
            </ul>

            <Divider />

            <h2>What we are not</h2>
            <p>
              We are not a store and don&apos;t sell anything: every purchase happens on Amazon. We don&apos;t take payment
              from brands to feature products. We earn a commission from Amazon on qualifying purchases made through our
              links, and the site shows labelled ads. <Link href="/how-it-works">How it works</Link> explains the details.
            </p>

            <Divider />

            <h2>Who runs it</h2>
            <p>
              {name} is built and run by {LEGAL.operator} in Israel. Every page, the daily price checks and the &ldquo;Our
              take&rdquo; notes come from one independent operator, not a media company or a retailer.
            </p>

            <Divider />

            <h2>Contact</h2>
            <p>
              Spotted a wrong price, a broken link, or have a suggestion? Email <a href={LEGAL_MAILTO}>{LEGAL.email}</a>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
