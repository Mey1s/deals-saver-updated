import Link from 'next/link';
import styles from '../content.module.css';
import { SITE } from '@/lib/site';
import { LEGAL, LEGAL_MAILTO } from '@/lib/legal';

export const metadata = {
  title: 'Privacy Policy',
  description: `What ${SITE.name} collects, why, and the choices you have`,
};

const Divider = () => <div className={styles.sectionDivider}></div>;

export default function PrivacyPolicyPage() {
  const name = SITE.name;
  const email = <a href={LEGAL_MAILTO}>{LEGAL.email}</a>;

  return (
    <div className={styles.container}>
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h1 className={styles.pageTitle}>Privacy Policy</h1>

          <div className={styles.pageContent}>
            <p>
              <strong>Last updated:</strong> {LEGAL.lastUpdated}
            </p>

            <Divider />

            <h2>1. Who we are</h2>
            <p>
              This Privacy Policy explains how {LEGAL.operator} (&quot;{name}&quot;, &quot;we&quot;, &quot;us&quot;) handles personal information
              when you visit {SITE.url} or otherwise use our services (the &quot;Service&quot;). We are the data controller for the
              information described here. For any privacy question or request, contact us at {email}.
            </p>
            <p>
              {name} does not offer user accounts and does not sell products. We collect as little personal information as
              we can to run the site.
            </p>

            <Divider />

            <h2>2. Information we collect</h2>

            <h3>2.1 Information you give us</h3>
            <ul>
              <li>
                <strong>Newsletter:</strong> if you subscribe, your email address, the date you subscribed and your
                confirmation that you accepted our terms.
              </li>
              <li>
                <strong>Emails you send us:</strong> your email address, name (if you include it) and the contents of your
                message.
              </li>
            </ul>

            <h3>2.2 Information collected automatically</h3>
            <ul>
              <li>
                <strong>Server and security logs:</strong> IP address, browser and device type, pages requested, referring
                page and time of the request. Our hosting provider records these to deliver the site, prevent abuse and
                keep it secure. We also briefly use IP addresses to rate‑limit requests.
              </li>
              <li>
                <strong>Analytics (only with your consent):</strong> if you allow analytics cookies, Google Analytics
                collects information such as pages viewed, clicks on deals, approximate location, device and browser,
                and how you reached the site.
              </li>
              <li>
                <strong>Performance metrics:</strong> Vercel Speed Insights measures page load performance. It does not use
                cookies and does not identify you.
              </li>
              <li>
                <strong>Advertising (where ads are shown):</strong> Google AdSense may use cookies or similar identifiers to
                serve ads, measure them and limit fraud. Personalized ads are used only if you consent.
              </li>
            </ul>

            <h3>2.3 Information we do not collect</h3>
            <p>
              We do not collect payment card details, shipping addresses or order details. When you click a deal you
              leave our site, and anything you do on Amazon or another seller&apos;s site is handled under its own privacy
              policy. We do not knowingly collect sensitive personal information.
            </p>

            <Divider />

            <h2>3. Cookies and local storage</h2>
            <ul>
              <li>
                <strong>Strictly necessary:</strong> we store your theme choice (light or dark) and your cookie consent
                choice in your browser&apos;s local storage. These do not leave your device.
              </li>
              <li>
                <strong>Analytics:</strong> Google Analytics cookies, set only after you accept them.
              </li>
              <li>
                <strong>Advertising:</strong> Google advertising cookies, set according to your consent choices.
              </li>
              <li>
                <strong>Affiliate cookies:</strong> when you click a link to Amazon, Amazon may set a cookie on its own site
                so that it can tell a purchase came from {name}. Amazon tells us only that a qualifying purchase was made
                and the commission earned, not who you are.
              </li>
            </ul>
            <p>
              If you visit from the European Economic Area, the United Kingdom or Switzerland, analytics and advertising
              storage is denied by default until you choose otherwise in our consent banner. Elsewhere it is allowed by
              default and you can opt out. Wherever you are, you can change your choice at any time with the
              &ldquo;Cookie settings&rdquo; link in the footer, and you can block or delete cookies in your browser settings.
            </p>

            <Divider />

            <h2>4. How we use information and our legal bases</h2>
            <ul>
              <li>
                <strong>To run, secure and fix the Service</strong> (logs, rate limiting, performance). Legal basis:
                our legitimate interest in operating a safe, working website.
              </li>
              <li>
                <strong>To send the newsletter</strong> you asked for. Legal basis: your consent, which you can withdraw at
                any time.
              </li>
              <li>
                <strong>To answer your emails.</strong> Legal basis: our legitimate interest in responding to you.
              </li>
              <li>
                <strong>To understand how the site is used and improve it</strong> (analytics). Legal basis: your consent.
              </li>
              <li>
                <strong>To show advertising</strong> and earn affiliate commissions that fund the site. Legal basis: your
                consent for personalized ads and non‑essential cookies; our legitimate interest otherwise.
              </li>
              <li>
                <strong>To comply with the law</strong> and to establish, exercise or defend legal claims. Legal basis:
                legal obligation and legitimate interest.
              </li>
            </ul>
            <p>We do not use your information for automated decisions that have legal or similarly significant effects on you.</p>

            <Divider />

            <h2>5. Who we share information with</h2>
            <p>
              We do <strong>not</strong> sell your personal information for money. We share it only with service
              providers that help us run the Service, and only as needed:
            </p>
            <ul>
              <li><strong>Vercel</strong> (website hosting, logs, performance metrics)</li>
              <li><strong>MongoDB Atlas</strong> (database hosting, including newsletter subscriber emails)</li>
              <li><strong>Google</strong> (Analytics, AdSense and email, under your consent choices where required)</li>
              <li><strong>Amazon</strong> (affiliate tracking when you click a deal link, as described above)</li>
            </ul>
            <p>
              We may also disclose information if required by law or a valid legal request, to protect the rights, property
              or safety of {name}, our users or others, or as part of a merger, sale or transfer of the Service, in which case
              this policy will continue to apply to the transferred information.
            </p>
            <p>
              Google&apos;s use of data is described at{' '}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
                How Google uses information from sites or apps that use its services
              </a>
              . You can manage personalized Google ads at{' '}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
                Google Ad Settings
              </a>{' '}
              and opt out of many interest‑based ads at{' '}
              <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">
                aboutads.info
              </a>
              .
            </p>

            <Divider />

            <h2>6. International transfers</h2>
            <p>
              Our service providers may store and process information in the United States and other countries whose
              data‑protection laws may differ from yours. Where required, transfers rely on appropriate safeguards such as
              the European Commission&apos;s Standard Contractual Clauses or an adequacy decision.
            </p>

            <Divider />

            <h2>7. How long we keep information</h2>
            <ul>
              <li><strong>Newsletter emails:</strong> until you unsubscribe or ask us to delete them.</li>
              <li><strong>Emails you send us:</strong> as long as needed to handle your request, and then up to 2 years.</li>
              <li>
                <strong>Logs and analytics:</strong> according to our providers&apos; retention settings, generally no longer than
                14 months.
              </li>
            </ul>
            <p>We may keep information longer where the law requires it or to resolve disputes and enforce our terms.</p>

            <Divider />

            <h2>8. Your rights and choices</h2>
            <p>Depending on where you live, you may have the right to:</p>
            <ul>
              <li>access the personal information we hold about you and get a copy of it;</li>
              <li>correct inaccurate information;</li>
              <li>have your information deleted;</li>
              <li>restrict or object to our use of it, including for direct marketing;</li>
              <li>receive it in a portable format;</li>
              <li>withdraw consent at any time, without affecting processing that already took place; and</li>
              <li>lodge a complaint with your local data‑protection authority.</li>
            </ul>
            <p>
              To exercise any right, email {email}. We may need to verify your request (for example, by asking you to reply
              from the email address concerned) and will respond within the time required by law, normally within 30 days.
              We will not discriminate against you for exercising your rights.
            </p>
            <p>
              <strong>California residents:</strong> we do not sell personal information. Advertising cookies may count as
              &quot;sharing&quot; for cross‑context behavioural advertising under California law; you can opt out by declining
              advertising cookies in our consent banner or by emailing us. You may use an authorized agent to make a request on your behalf.
            </p>

            <Divider />

            <h2>9. Security</h2>
            <p>
              We use reasonable technical and organizational measures to protect personal information, including encrypted
              (HTTPS) connections and restricted access to our systems. However, no method of transmission or storage is
              completely secure, and we cannot guarantee the absolute security of your information. You use the Service at
              your own risk.
            </p>

            <Divider />

            <h2>10. Children</h2>
            <p>
              The Service is not intended for anyone under 16, and we do not knowingly collect personal information from
              children. If you believe a child has given us personal information, contact {email} and we will delete it.
            </p>

            <Divider />

            <h2>11. Third‑party sites</h2>
            <p>
              Our pages link to Amazon and other websites that have their own privacy policies. We are not responsible for
              how they handle your information. Please read their policies before giving them any data.
            </p>

            <Divider />

            <h2>12. Changes to this policy</h2>
            <p>
              We may update this Privacy Policy from time to time. The updated version will be posted here with a new
              &quot;Last updated&quot; date. If a change is material, we will make reasonable efforts to highlight it on the Service
              or, if you subscribe to our newsletter, by email.
            </p>

            <Divider />

            <h2>13. Contact</h2>
            <p>For any question or request about this policy or your personal information, email us at {email}.</p>
          </div>

          <Link href="/" className={styles.backLink}>
            Back to Home
          </Link>
        </div>
      </section>
    </div>
  );
}
