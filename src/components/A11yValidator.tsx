'use client';

import { useEffect, useState } from 'react';

/**
 * Accessibility Validator Component
 * 
 * This component performs runtime accessibility checks on client-side rendered components
 * and highlights/logs issues to aid developers in fixing accessibility problems.
 * 
 * This should be enabled only in development mode.
 */
const A11yValidator = () => {
  // Always disable in production mode
  const disable = process.env.NODE_ENV === 'production';
  const [issues, setIssues] = useState<string[]>([]);
  
  useEffect(() => {
    if (disable) return;
    
    // Delay validation until components are fully rendered
    const timeout = setTimeout(() => {
      const validationIssues: string[] = [];
      
      // Check for images without alt text
      document.querySelectorAll('img').forEach((img, index) => {
        if (!img.hasAttribute('alt')) {
          validationIssues.push(`Image #${index + 1} missing alt text`);
          // Highlight the issue visually
          img.style.border = '3px solid red';
          img.style.position = 'relative';
        }
      });
      
      // Check for interactive elements without accessible names
      document.querySelectorAll('button, a[href], [role="button"], [role="link"]').forEach((el, index) => {
        const hasAccessibleName = 
          el.hasAttribute('aria-label') || 
          el.hasAttribute('aria-labelledby') || 
          (el.textContent && el.textContent.trim().length > 0);
        
        if (!hasAccessibleName) {
          const tagName = el.tagName.toLowerCase();
          validationIssues.push(`${tagName} #${index + 1} missing accessible name`);
          // Highlight the issue
          (el as HTMLElement).style.border = '3px solid orange';
          (el as HTMLElement).style.position = 'relative';
        }
      });
      
      // Check for heading level skipping
      let lastHeadingLevel = 0;
      document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading) => {
        const currentLevel = parseInt(heading.tagName.charAt(1));
        
        if (lastHeadingLevel > 0 && currentLevel - lastHeadingLevel > 1) {
          validationIssues.push(`Heading level skipped from h${lastHeadingLevel} to h${currentLevel}`);
          // Highlight the issue
          (heading as HTMLElement).style.border = '3px solid purple';
          (heading as HTMLElement).style.position = 'relative';
        }
        
        lastHeadingLevel = currentLevel;
      });
      
      // Check for form fields without labels
      document.querySelectorAll('input, textarea, select').forEach((field, index) => {
        if (field.getAttribute('type') === 'hidden') return;
        
        const id = field.getAttribute('id');
        const hasLabel = id && document.querySelector(`label[for="${id}"]`);
        const hasAriaLabel = field.hasAttribute('aria-label') || field.hasAttribute('aria-labelledby');
        
        if (!hasLabel && !hasAriaLabel) {
          const tagName = field.tagName.toLowerCase();
          validationIssues.push(`${tagName} #${index + 1} missing associated label`);
          // Highlight the issue
          (field as HTMLElement).style.border = '3px solid blue';
          (field as HTMLElement).style.position = 'relative';
        }
      });
      
      setIssues(validationIssues);
      
      // Log issues to console
      if (validationIssues.length > 0) {
        console.group('Accessibility Issues');
        validationIssues.forEach(issue => console.warn(`⚠️ ${issue}`));
        console.groupEnd();
      }
    }, 1000);
    
    return () => clearTimeout(timeout);
  }, [disable]);
  
  // Only render the UI in development mode when issues are found
  if (disable || issues.length === 0) return null;
  
  return (
    <div 
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        backgroundColor: '#FEF3F2',
        color: '#B42318',
        padding: '16px',
        borderRadius: '8px',
        maxWidth: '400px',
        zIndex: 9999,
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
        fontSize: '14px',
        border: '1px solid #FED7D7'
      }}
    >
      <h3 style={{ margin: '0 0 8px', fontSize: '16px' }}>
        Accessibility Issues: {issues.length}
      </h3>
      <ul style={{ margin: 0, paddingLeft: '20px' }}>
        {issues.slice(0, 5).map((issue, index) => (
          <li key={index} style={{ marginBottom: '4px' }}>{issue}</li>
        ))}
        {issues.length > 5 && (
          <li>...and {issues.length - 5} more issues</li>
        )}
      </ul>
      <p style={{ marginTop: '8px', fontSize: '12px' }}>
        These issues are only visible in development mode
      </p>
    </div>
  );
};

export default A11yValidator;
