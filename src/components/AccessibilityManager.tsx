'use client';

import { useEffect } from 'react';

/**
 * AccessibilityManager component to manage global accessibility features
 * Handles keyboard navigation, focus indicators, and other a11y concerns
 */
const AccessibilityManager = () => {
  useEffect(() => {
    // Add class to body when user is navigating with keyboard
    // This helps with showing focus indicators only when needed
    const handleFirstTab = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        document.body.classList.add('user-is-tabbing');
        
        // Remove event listener after first tab
        window.removeEventListener('keydown', handleFirstTab);
        
        // Add event listener for mouse use to remove the class
        window.addEventListener('mousedown', handleMouseDown);
      }
    };
    
    // Remove keyboard navigation class when mouse is used
    const handleMouseDown = () => {
      document.body.classList.remove('user-is-tabbing');
    };
    
    // Add announcement div for screen readers
    const announcementContainer = document.createElement('div');
    announcementContainer.id = 'screen-reader-announcer';
    announcementContainer.setAttribute('aria-live', 'polite');
    announcementContainer.setAttribute('aria-atomic', 'true');
    announcementContainer.classList.add('sr-only');
    document.body.appendChild(announcementContainer);
    
    // Add listener for keyboard navigation
    window.addEventListener('keydown', handleFirstTab);
    
    // Check if reduced motion is preferred
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (prefersReducedMotion.matches) {
      document.documentElement.classList.add('reduced-motion');
    }
    
    prefersReducedMotion.addEventListener('change', (event) => {
      if (event.matches) {
        document.documentElement.classList.add('reduced-motion');
      } else {
        document.documentElement.classList.remove('reduced-motion');
      }
    });
    
    return () => {
      // Clean up event listeners
      window.removeEventListener('keydown', handleFirstTab);
      window.removeEventListener('mousedown', handleMouseDown);
      prefersReducedMotion.removeEventListener('change', () => {});
      
      // Remove announcement container
      if (document.getElementById('screen-reader-announcer')) {
        document.body.removeChild(announcementContainer);
      }
    };
  }, []);
  
  // Function to make announcements to screen readers
  useEffect(() => {
    // Add to window object so it can be called from anywhere
    (window as any).announceToScreenReader = (message: string) => {
      const announcer = document.getElementById('screen-reader-announcer');
      if (announcer) {
        announcer.textContent = '';
        // Trigger browser to announce the new content
        setTimeout(() => {
          announcer.textContent = message;
        }, 100);
      }
    };
    
    return () => {
      (window as any).announceToScreenReader = undefined;
    };
  }, []);
  
  return null; // This component doesn't render anything visible
};

export default AccessibilityManager;
