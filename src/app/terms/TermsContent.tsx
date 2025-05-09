'use client';

import Link from 'next/link';
import styles from '../page.module.css';

export default function TermsContent() {
  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>Terms and Conditions</h1>
        
        <div className={styles.termsContainer}>
          <h2>1. Newsletter Subscription</h2>
          <p>
            By subscribing to our newsletter, you agree to receive periodic emails from us 
            containing information about our products, deals, promotions, and other relevant content.
          </p>
          
          <h2>2. Privacy Policy</h2>
          <p>
            We value your privacy. Your email address and any personal information you provide 
            will be stored securely and will not be shared with third parties without your consent, 
            except as required by law.
          </p>
          
          <h2>3. Unsubscribing</h2>
          <p>
            You can unsubscribe from our newsletter at any time by clicking the unsubscribe link 
            included in every email we send or by contacting us directly.
          </p>
          
          <h2>4. Data Retention</h2>
          <p>
            We will retain your information for as long as your subscription is active or as needed 
            to provide you with our services. If you wish to request the deletion of your data, 
            please contact us.
          </p>
          
          <h2>5. Changes to Terms</h2>
          <p>
            We reserve the right to modify these terms at any time. We will notify subscribers 
            of any material changes to these terms.
          </p>
        </div>
        
        <div className={styles.buttonContainer}>
          <Link href="/" className={styles.button}>
            Back to Home
          </Link>
        </div>
      </main>
    </div>
  );
} 