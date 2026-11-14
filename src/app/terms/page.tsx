import Link from 'next/link';
import styles from '../content.module.css';
import { SITE } from '@/lib/site';
import { LEGAL, LEGAL_MAILTO } from '@/lib/legal';

export const metadata = {
  title: 'Terms of Service',
  description: `The terms that apply when you use ${SITE.name}`,
};

const Divider = () => <div className={styles.sectionDivider}></div>;

export default function TermsOfServicePage() {
  const name = SITE.name;
  const email = <a href={LEGAL_MAILTO}>{LEGAL.email}</a>;

  return (
    <div className={styles.container}>
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h1 className={styles.pageTitle}>Terms of Service</h1>

          <div className={styles.pageContent}>
            <p>
              <strong>Last updated:</strong> {LEGAL.lastUpdated}
            </p>

            <Divider />

            <h2>1. Agreement to these Terms</h2>
            <p>
              These Terms of Service (&quot;Terms&quot;) are a binding agreement between you and {LEGAL.operator}{' '}
              (&quot;{name}&quot;, &quot;we&quot;, &quot;us&quot; or &quot;our&quot;), the operator of {SITE.url} and any related pages, newsletters and
              services (together, the &quot;Service&quot;). By accessing or using the Service you confirm that you have read,
              understood and agree to these Terms and to our <Link href="/privacy">Privacy Policy</Link>. If you do not agree,
              do not use the Service.
            </p>
            <p>
              You must be at least 18 years old, or the age of majority where you live, to use the Service. If you are
              using the Service on behalf of an organization, you confirm you are authorized to accept these Terms for it.
            </p>

            <Divider />

            <h2>2. What the Service is</h2>
            <p>
              {name} is an independent website that lists products and price reductions found on Amazon and links to them.
              We do not sell, ship, stock, warrant or provide customer service for any product. Every purchase you make is
              made on a third‑party website (such as Amazon) under that website&apos;s own terms, and the contract of sale is
              solely between you and that seller.
            </p>
            <p>
              The Service is provided for general information only. Nothing on it is financial, legal, safety or
              professional advice, and you are solely responsible for your own purchasing decisions.
            </p>

            <Divider />

            <h2>3. Affiliate disclosure</h2>
            <p>
              {name} is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program
              designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com. As
              an Amazon Associate we earn from qualifying purchases. This means we may receive a commission when you buy
              something through a link on the Service, at no extra cost to you. We may also display advertising, including
              through Google AdSense. These relationships do not change the price you pay.
            </p>
            <p>
              Amazon, the Amazon logo and related marks are trademarks of Amazon.com, Inc. or its affiliates. All other
              product names, logos and brands belong to their respective owners. Their use on the Service is for
              identification only and does not imply endorsement by, or affiliation with, those owners.
            </p>

            <Divider />

            <h2>4. Prices, availability and accuracy</h2>
            <ul>
              <li>
                Prices, discounts, coupons, ratings, stock levels and other product information are gathered automatically
                or by hand from third parties and are shown &quot;as of&quot; the time they were retrieved. They can change at any
                moment, without notice, and may be out of date, incomplete or wrong when you see them.
              </li>
              <li>
                The price and terms shown on the seller&apos;s website at the time of purchase are the only ones that apply. Always
                confirm the price, the seller, shipping costs, return policy and product details on the seller&apos;s page before
                you buy.
              </li>
              <li>
                Discount percentages and &quot;was&quot; prices are estimates based on the information available to us and are not a
                guarantee of savings.
              </li>
              <li>
                We do not guarantee that any deal is available, that any product is suitable, safe, genuine or of any
                particular quality, or that any seller will perform.
              </li>
            </ul>

            <Divider />

            <h2>5. Acceptable use</h2>
            <p>You agree not to:</p>
            <ul>
              <li>use the Service in breach of any law or regulation, or for any fraudulent or harmful purpose;</li>
              <li>
                scrape, crawl, copy, harvest or republish content or data from the Service by automated means, or use it to
                build a competing product or dataset, without our prior written permission;
              </li>
              <li>
                interfere with, overload, probe, test the vulnerability of, or bypass any security or access control of
                the Service or its infrastructure;
              </li>
              <li>attempt to access any non‑public area of the Service, including administrative pages;</li>
              <li>
                generate fake clicks, impressions or purchases, or otherwise manipulate affiliate links or advertising on the
                Service;
              </li>
              <li>introduce viruses, malware or any other harmful code; or</li>
              <li>impersonate any person, or misrepresent your connection with {name}.</li>
            </ul>
            <p>
              We may investigate any misuse and may block access, remove content or take legal action at our discretion.
            </p>

            <Divider />

            <h2>6. Intellectual property</h2>
            <p>
              The Service, including its design, text, graphics, logos, software, selection and arrangement of content, is
              owned by or licensed to {name} and is protected by copyright, trademark and other laws. We grant you a
              limited, personal, non‑exclusive, non‑transferable, revocable licence to view the Service for your own
              non‑commercial use. All rights not expressly granted are reserved. Product images and descriptions are the
              property of their respective owners.
            </p>

            <Divider />

            <h2>7. Feedback and messages you send us</h2>
            <p>
              If you send us suggestions, ideas or other feedback, you grant us a worldwide, perpetual, irrevocable,
              royalty‑free right to use it for any purpose, without any obligation to you.
            </p>

            <Divider />

            <h2>8. Newsletter and emails</h2>
            <p>
              If we offer a newsletter and you subscribe, you agree to receive emails about deals and the Service. You can
              unsubscribe at any time using the link in any email or by writing to {email}.
            </p>

            <Divider />

            <h2>9. Third‑party websites and services</h2>
            <p>
              The Service links to and relies on websites and services we do not control, including Amazon, Google and our
              hosting providers. We are not responsible for their content, products, availability, security, privacy
              practices or terms, and your use of them is at your own risk and governed by their terms.
            </p>

            <Divider />

            <h2>10. Disclaimer of warranties</h2>
            <p>
              <strong>
                To the fullest extent permitted by law, the Service and all content, prices and information on it are
                provided &quot;as is&quot; and &quot;as available&quot;, without warranties of any kind, whether express, implied or statutory,
                including any implied warranties of merchantability, fitness for a particular purpose, title, accuracy and
                non‑infringement. We do not warrant that the Service will be uninterrupted, timely, secure or error‑free,
                that defects will be corrected, or that the Service is free of viruses or other harmful components.
              </strong>
            </p>

            <Divider />

            <h2>11. Limitation of liability</h2>
            <p>
              <strong>
                To the fullest extent permitted by law, {name}, its owner(s), operators, contributors and service providers
                will not be liable for any indirect, incidental, special, consequential, exemplary or punitive damages, or
                for any loss of profits, revenue, savings, data, goodwill or opportunity, arising out of or relating to the
                Service, any product or deal shown on it, any purchase you make from a third party, or these Terms, whether
                based on contract, tort (including negligence), strict liability or any other theory, even if we were
                advised of the possibility of such damages.
              </strong>
            </p>
            <p>
              <strong>
                Our total aggregate liability for all claims relating to the Service or these Terms will not exceed fifty US
                dollars (US$50).
              </strong>
            </p>
            <p>
              Some jurisdictions do not allow certain exclusions or limitations, so some of the above may not apply to you.
              Nothing in these Terms excludes or limits liability that cannot be excluded or limited under applicable law,
              including liability for fraud or for death or personal injury caused by negligence.
            </p>

            <Divider />

            <h2>12. Indemnification</h2>
            <p>
              You agree to defend, indemnify and hold harmless {name} and its owner(s), operators, contributors and
              service providers from and against any claims, liabilities, damages, losses, costs and expenses (including
              reasonable legal fees) arising out of or relating to your use or misuse of the Service, your breach of these
              Terms, or your violation of any law or the rights of any third party.
            </p>

            <Divider />

            <h2>13. Changes to the Service and suspension</h2>
            <p>
              We may change, suspend or discontinue all or part of the Service, remove any content or deal, or restrict or
              end your access, at any time, for any reason, with or without notice and without liability to you. Sections
              that by their nature should survive (including 3, 4, 6, 7 and 9 to 16) survive any termination.
            </p>

            <Divider />

            <h2>14. Governing law and disputes</h2>
            <ul>
              <li>
                These Terms and any dispute arising out of or relating to them or the Service are governed by the laws of{' '}
                {LEGAL.governingLaw}, without regard to its conflict‑of‑law rules.
              </li>
              <li>
                Before starting any formal proceeding, you agree to first contact us at {email} and try in good faith to
                resolve the dispute informally for at least 30 days.
              </li>
              <li>
                Subject to the above, the courts of {LEGAL.courts} have exclusive jurisdiction, and you consent to their
                jurisdiction and venue. This does not take away any mandatory right you may have as a consumer to bring
                proceedings in the courts where you live.
              </li>
              <li>
                To the extent permitted by law, claims must be brought individually and not as a plaintiff or class member in
                any class, collective or representative action, and any claim must be brought within one (1) year after it
                arises, or it is permanently barred.
              </li>
            </ul>

            <Divider />

            <h2>15. Changes to these Terms</h2>
            <p>
              We may update these Terms from time to time. The updated version will be posted on this page with a new
              &quot;Last updated&quot; date and takes effect when posted. If a change is material, we will make reasonable efforts to
              highlight it on the Service. Your continued use of the Service after the update means you accept the revised
              Terms.
            </p>

            <Divider />

            <h2>16. General</h2>
            <ul>
              <li>
                <strong>Entire agreement:</strong> these Terms and the Privacy Policy are the entire agreement between you
                and us regarding the Service.
              </li>
              <li>
                <strong>Severability:</strong> if any provision is found unenforceable, it will be enforced to the maximum
                extent possible and the rest of these Terms remain in full effect.
              </li>
              <li>
                <strong>No waiver:</strong> our failure to enforce any provision is not a waiver of our right to do so later.
              </li>
              <li>
                <strong>Assignment:</strong> you may not transfer your rights under these Terms. We may assign them, for
                example as part of a sale or transfer of the Service.
              </li>
              <li>
                <strong>Force majeure:</strong> we are not liable for any delay or failure caused by events beyond our
                reasonable control, including outages of third‑party services.
              </li>
              <li>
                <strong>Language:</strong> if these Terms are translated, the English version prevails in case of any
                conflict.
              </li>
              <li>
                <strong>Notices:</strong> we may give you notice by posting on the Service or by email if you have given us
                your address. You may give us notice only by email to {email}.
              </li>
            </ul>

            <Divider />

            <h2>17. Contact</h2>
            <p>For any question about these Terms or the Service, email us at {email}.</p>
          </div>

          <Link href="/" className={styles.backLink}>
            Back to Home
          </Link>
        </div>
      </section>
    </div>
  );
}
