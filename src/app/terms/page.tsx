import Link from 'next/link';
import styles from '../page.module.css';

export const metadata = {
  title: 'Terms of Service',
  description: 'Terms and conditions for using Deals-Saver',
};

export default function TermsOfServicePage() {
  return (
    <main className={styles.container}>
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h1 className={styles.pageTitle}>Terms of Service</h1>
          
          <div className={styles.pageContent}>
            <p>
              <strong>Last Updated:</strong> May 19, 2025
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>1. Introduction</h2>
            <p>
              Welcome to Deals‑Saver! These Terms of Service ("Terms") govern your access to and use of the 
              Deals‑Saver website, applications, and related services (collectively, the "Service"). By accessing 
              or using our Service, you agree to be bound by these Terms. If you do not agree, please do not use the Service.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>2. Definitions</h2>
            <ul>
              <li><strong>User</strong>: any individual or entity that accesses or uses the Service.</li>
              <li><strong>Content</strong>: text, images, videos, links, data, or other materials posted or transmitted through the Service.</li>
              <li><strong>Deal</strong>: information about discounts, promotions, or special offers on products or services, provided via the Service.</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>3. Account Registration and Security</h2>
            <ol>
              <li>You must provide accurate, current, and complete information when registering.</li>
              <li>You are responsible for safeguarding your password and account credentials.</li>
              <li>You agree to notify us immediately of any unauthorized use or security breach.</li>
            </ol>
            <p>
              Failure to comply may result in suspension or termination of your account.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>4. User Conduct</h2>
            <p>
              When using the Service, you agree not to:
            </p>
            <ul>
              <li>Violate any applicable law or regulation.</li>
              <li>Infringe any third-party rights (intellectual property, privacy, publicity).</li>
              <li>Post harmful, fraudulent, or inappropriate Content.</li>
              <li>Interfere with or disrupt the Service's operation or servers.</li>
              <li>Attempt to gain unauthorized access to systems or data.</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>5. Content Ownership and License</h2>
            <ol>
              <li><strong>Your Content</strong>: You retain ownership of Content you submit. By posting Content, you grant Deals‑Saver a worldwide, royalty‑free, sublicensable, transferable license to use, display, modify, and distribute that Content in connection with the Service.</li>
              <li><strong>Our Content</strong>: All Service‑provided Content (excluding User Content) is owned by Deals‑Saver or its licensors and protected by copyright, trademark, and other laws. You may not use our trademarks or proprietary content without express written permission.</li>
            </ol>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>6. Products, Deals, and Disclaimers</h2>
            <ul>
              <li>We strive for accuracy of deal information but make no guarantees regarding prices, availability, or merchant terms.</li>
              <li>All transactions occur between you and the merchant; we are not a party to those transactions and bear no responsibility for goods or services purchased.</li>
              <li>You agree to verify deal details directly with the merchant before purchase.</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>7. Fees and Payments</h2>
            <ul>
              <li>Access to most features of the Service is free.</li>
              <li>We may offer premium features or subscriptions; terms and fees for such offerings will be disclosed at the time of purchase.</li>
              <li>All fees are non‑refundable except as required by law or as explicitly stated.</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>8. Third‑Party Links and Integrations</h2>
            <ul>
              <li>The Service may contain links to third‑party websites or services. We are not responsible for the content, privacy, or practices of those sites.</li>
              <li>Any integration with external services is subject to the third party's terms and privacy policies.</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>9. Termination and Suspension</h2>
            <ul>
              <li>We may suspend or terminate your access for violations of these Terms, for inactivity, or at our discretion, with or without notice.</li>
              <li>Upon termination, your right to use the Service ceases immediately.</li>
              <li>Provisions that by their nature survive termination (e.g., ownership, disclaimers, limitations of liability) will remain in effect.</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>10. Disclaimers and Limitation of Liability</h2>
            <ul>
              <li><strong>AS IS / AS AVAILABLE</strong>: The Service is provided without warranties of any kind.</li>
              <li><strong>Limitation of Liability</strong>: To the maximum extent permitted by law, Deals‑Saver and its affiliates will not be liable for any indirect, incidental, special, or consequential damages, or loss of profits, data, or goodwill arising out of or related to the Service, even if advised of the possibility.</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>11. Indemnification</h2>
            <p>
              You agree to defend, indemnify, and hold harmless Deals‑Saver and its officers, directors, employees, and agents from any claims, liabilities, damages, losses, and expenses (including reasonable attorneys' fees) arising out of your use of the Service or violation of these Terms.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>12. Governing Law and Dispute Resolution</h2>
            <ul>
              <li>These Terms are governed by the laws of the State of [Your State], USA, without regard to conflict of law rules.</li>
              <li>Any dispute arising under these Terms will be subject to the exclusive jurisdiction of the state and federal courts located in [Your County], [Your State].</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>13. Changes to These Terms</h2>
            <p>
              We may update these Terms at any time. For material changes, we will provide at least 30 days' notice via email or a notice on the Service prior to the effective date. Continued use after changes indicates acceptance.
            </p>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>14. Miscellaneous</h2>
            <ul>
              <li><strong>Severability:</strong> If any provision is invalid, the remainder will remain in full force.</li>
              <li><strong>Entire Agreement:</strong> These Terms and our Privacy Policy constitute the entire agreement regarding the Service.</li>
              <li><strong>Waiver:</strong> No waiver of any term is a waiver of any other term or continuing breach.</li>
            </ul>
            
            <div className={styles.sectionDivider}></div>
            
            <h2>15. Contact Us</h2>
            <p>
              If you have questions about these Terms, please contact us at:
            </p>
            <ul>
              <li><strong>Email:</strong> <a href="mailto:legal@deals-saver.com">legal@deals-saver.com</a></li>
              <li><strong>Contact Form:</strong> deals-saver.com/contact</li>
            </ul>
          </div>
          
          <Link href="/" className={styles.backLink}>
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
