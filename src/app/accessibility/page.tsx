import Link from 'next/link';
import styles from '../content.module.css';

export const metadata = {
  title: 'Accessibility Statement',
  description: 'Our commitment to web accessibility',
};

export default function AccessibilityPage() {
  return (
    <div className={styles.container}>
      <section className={styles.pageSection}>
        <div className={styles.pageSectionContainer}>
          <h1 className={styles.pageTitle}>Accessibility Statement</h1>
          
          <div className={styles.pageContent}>
            <h2>Our Commitment to Accessibility</h2>
            <p>
              Deals Saver is committed to ensuring digital accessibility for people with disabilities. 
              We are continually improving the user experience for everyone, and applying the relevant 
              accessibility standards.
            </p>
            
            <h2>Conformance Status</h2>
            <p>
              The Web Content Accessibility Guidelines (WCAG) defines requirements for designers and 
              developers to improve accessibility for people with disabilities. It defines three levels 
              of conformance: Level A, Level AA, and Level AAA. Deals Saver is partially conformant 
              with WCAG 2.1 level AA. Partially conformant means that some parts of the content do not 
              fully conform to the accessibility standard.
            </p>
            
            <h2>Accessibility Features</h2>
            <ul>
              <li>Keyboard navigation support</li>
              <li>Proper semantic HTML structure</li>
              <li>ARIA attributes for enhanced screen reader support</li>
              <li>Skip to content link for keyboard users</li>
              <li>High contrast mode support</li>
              <li>Reduced motion support for users with vestibular disorders</li>
              <li>Focus management for interactive elements</li>
              <li>Alternative text for images</li>
              <li>Consistent navigation structure</li>
            </ul>
            
            <h2>Feedback</h2>
            <p>
              We welcome your feedback on the accessibility of Deals Saver. Please let us know if you 
              encounter accessibility barriers on our website by:
            </p>
            <ul>
              <li>Email: <a href="mailto:deal.whisperer.support@gmail.com">deal.whisperer.support@gmail.com</a></li>
              {/* <li>
                <Link href="/contact" className={styles.inlineLink}>
                  Contact Form
                </Link>
              </li> */}
            </ul>
            
            <h2>Technical Specifications</h2>
            <p>
              Accessibility of Deals Saver relies on the following technologies to work with the 
              particular combination of web browser and any assistive technologies or plugins installed 
              on your computer:
            </p>
            <ul>
              <li>HTML</li>
              <li>WAI-ARIA</li>
              <li>CSS</li>
              <li>JavaScript</li>
            </ul>
            
            <p>
              These technologies are relied upon for conformance with the accessibility standards used.
            </p>
            
            <h2>Assessment Approach</h2>
            <p>
              Deals Saver has assessed the accessibility of the website by the following approaches:
            </p>
            <ul>
              <li>Self-evaluation</li>
              <li>Automated testing with accessibility tools</li>
              <li>User testing with assistive technologies</li>
            </ul>
          </div>
          
          <Link href="/" className={styles.backLink}>
            Back to Home
          </Link>
        </div>
      </section>
    </div>
  );
}
