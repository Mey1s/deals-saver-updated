import Link from 'next/link';
import styles from '../page.module.css';

export const metadata = {
  title: 'Privacy Policy',
  description: 'How we collect, use, and protect your data',
};

export default function PrivacyPolicyPage() {
  return (
    <main className={styles.container}>
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h1 className={styles.pageTitle}>Privacy Policy</h1>
          
          <div className={styles.pageContent}>
            <p>
              <strong>Last Updated:</strong> May 19, 2025
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>1. Introduction</h2>
            <p>
              At Deals‑Saver, your privacy is important to us. We are committed to protecting your personal 
              data and being transparent about how we collect, use, share, and safeguard it. This Privacy 
              Policy applies when you access our website (deals‑saver.com) or use any of our related services 
              (collectively, the "Services").
            </p>
            <p>
              By accessing or using our Services, you agree to this Privacy Policy. If you do not agree, 
              please do not use our Services.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>2. Information We Collect</h2>
            
            <h3>2.1 Personal Data You Provide</h3>
            <p>
              When you register for an account or otherwise interact with our Services, you may provide us with:
            </p>
            <ul>
              <li><strong>Contact information:</strong> name, email address, mailing address (optional)</li>
              <li><strong>Account credentials:</strong> password (stored encrypted)</li>
              <li><strong>Profile details:</strong> preferences, saved deals, and other optional profile fields</li>
              <li><strong>Communications:</strong> feedback, support requests, survey responses</li>
            </ul>
            
            <h3>2.2 Automatically Collected Data</h3>
            <p>
              When you use our Services, we automatically collect:
            </p>
            <ul>
              <li><strong>Usage data:</strong> pages visited, features used, session duration, interaction details</li>
              <li><strong>Device data:</strong> IP address, browser type & version, operating system, device identifiers</li>
              <li><strong>Location data:</strong> approximate location based on IP or device timezone setting</li>
              <li><strong>Referral data:</strong> referring site or ad, search terms</li>
            </ul>
            
            <h3>2.3 Cookies and Tracking Technologies</h3>
            <p>
              We use cookies, web beacons, local storage, and similar technologies. Types of cookies include:
            </p>
            <ul>
              <li><strong>Essential:</strong> required for basic functionality</li>
              <li><strong>Functional:</strong> remember your preferences and settings</li>
              <li><strong>Analytics:</strong> track usage to improve performance</li>
              <li><strong>Marketing:</strong> deliver targeted advertising</li>
            </ul>
            <p>
              You can manage cookie preferences via our Cookie Settings link in the site footer or through 
              your browser settings; blocking some cookies may impact site functionality.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>3. How We Use Your Data</h2>
            <p>
              We process personal data to:
            </p>
            <ol>
              <li>Provide and improve our Services</li>
              <li>Personalize content and recommendations</li>
              <li>Communicate with you (emails, notifications)</li>
              <li>Send marketing and promotional materials (with your consent, where required)</li>
              <li>Detect, prevent, and address fraud, security issues, and abuse</li>
              <li>Comply with legal obligations</li>
            </ol>
            <p>
              Where required by law (e.g., GDPR), we rely on the following legal bases to process your data:
            </p>
            <ul>
              <li><strong>Consent:</strong> for marketing communications and non‑essential cookies</li>
              <li><strong>Performance of contract:</strong> to provide Services you request</li>
              <li><strong>Legal compliance:</strong> to satisfy regulatory requirements</li>
              <li><strong>Legitimate interests:</strong> for fraud prevention and analytics, provided your rights don't override them</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>4. Data Sharing and Disclosures</h2>
            <p>
              We may share your personal data with:
            </p>
            <ul>
              <li><strong>Third‑party service providers</strong> (payment processors, hosting providers, analytics, email services) under confidentiality agreements</li>
              <li><strong>Affiliates and partners</strong> who support our business operations</li>
              <li><strong>Law enforcement or government authorities</strong> as required by law or to protect rights</li>
            </ul>
            <p>
              We do <strong>not</strong> sell your personal data. If we change this practice, we will provide notice and obtain consent where required.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>5. International Data Transfers</h2>
            <p>
              Your data may be stored and processed in the United States or other jurisdictions where our service 
              providers operate. When transferring data outside your country, we implement appropriate safeguards 
              (e.g., Standard Contractual Clauses, Privacy Shield frameworks) as required by applicable law.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>6. Data Retention</h2>
            <p>
              We retain personal data only as long as necessary to:
            </p>
            <ul>
              <li>Fulfill the purposes outlined in this Privacy Policy</li>
              <li>Comply with legal, regulatory, or internal policy requirements</li>
            </ul>
            <p>
              Upon expiry of the retention period, we securely delete or anonymize the data.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>7. Your Rights</h2>
            <p>
              Depending on your jurisdiction, you may have rights to:
            </p>
            <ul>
              <li><strong>Access</strong> your personal data</li>
              <li><strong>Rectify</strong> inaccurate or incomplete data</li>
              <li><strong>Erase</strong> your data (right to be forgotten)</li>
              <li><strong>Restrict</strong> or <strong>object</strong> to processing</li>
              <li><strong>Port</strong> your data to another service</li>
              <li><strong>Withdraw consent</strong> at any time (where processing is based on consent)</li>
            </ul>
            <p>
              To exercise these rights, contact us at <strong><a href="mailto:privacy@deals-saver.com">privacy@deals-saver.com</a></strong> or via our Contact page.
            </p>
            <p>
              <strong>EU Data Protection Officer:</strong><br />
              Name: Jane Doe (DPO)<br />
              Email: <a href="mailto:dpo@deals-saver.com">dpo@deals-saver.com</a>
            </p>
            <p>
              <strong>California Privacy Rights:</strong><br />
              California residents have additional rights under the CCPA/CPRA. To learn more or submit a request, 
              visit our California Privacy Notice at deals-saver.com/ccpa.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>8. Security</h2>
            <p>
              We implement industry‑standard technical and organizational measures, including:
            </p>
            <ul>
              <li>Encryption of data in transit and at rest</li>
              <li>Regular security assessments and audits</li>
              <li>Access controls, multi‑factor authentication for systems</li>
              <li>Ongoing monitoring for suspicious activity</li>
            </ul>
            <p>
              Although we strive to secure your data, no system is completely risk‑free. We do not guarantee absolute security.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>9. Children's Privacy</h2>
            <p>
              Our Services are not directed to individuals under 13. We do not knowingly collect personal data from 
              children under 13. If you believe a child has provided us data, please contact us to have it deleted.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>10. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy periodically. We will post the revised version with a new "Last Updated" date. 
              Continued use of the Services signifies acceptance of the updated policy.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>11. Contact Us</h2>
            <p>
              If you have questions, concerns, or requests regarding this Privacy Policy:
            </p>
            <ul>
              <li><strong>Email:</strong> <a href="mailto:privacy@deals-saver.com">privacy@deals-saver.com</a></li>
              <li><strong>DPO Email:</strong> <a href="mailto:dpo@deals-saver.com">dpo@deals-saver.com</a></li>
              <li><strong>Contact Form:</strong> deals-saver.com/contact</li>
            </ul>
            <p>
              Thank you for trusting Deals‑Saver with your personal data.
            </p>
          </div>
          
          <Link href="/" className={styles.backLink}>
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
