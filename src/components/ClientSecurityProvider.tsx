'use client';

import { useEffect } from 'react';
import clientSecurity from '@/lib/security/clientSecurity';

/**
 * ClientSecurityProvider
 * 
 * This component initializes critical client-side security protections throughout the application:
 * - DOM-based XSS monitoring and prevention
 * - CSRF protection for all API requests
 * - Client-side data leakage prevention
 * - Clickjacking protection
 * 
 * It's designed to work together with server-side security measures for comprehensive protection.
 */
const ClientSecurityProvider = () => {
  useEffect(() => {
    // Set up all client-side security protections
    const cleanup = clientSecurity.setupClientSecurity();
    
    // Add a CSRF token meta tag if not present
    if (!document.querySelector('meta[name="csrf-token"]')) {
      const meta = document.createElement('meta');
      meta.name = 'csrf-token';
      meta.content = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      document.head.appendChild(meta);
    }
    
    // Add other security headers in meta tags
    const addSecurityMeta = (name: string, content: string) => {
      if (!document.querySelector(`meta[name="${name}"]`)) {
        const meta = document.createElement('meta');
        meta.name = name;
        meta.content = content;
        document.head.appendChild(meta);
      }
    };
    
    // Add security meta tags - complementing server headers but providing client fallbacks
    addSecurityMeta('referrer', 'strict-origin-when-cross-origin');
    addSecurityMeta('x-content-type-options', 'nosniff');
    addSecurityMeta('x-frame-options', 'DENY');
    
    // Watch for security violations in the console
    if (window.console) {
      const originalError = console.error;
      console.error = (...args) => {
        const errorMessage = args.join(' ');
        if (
          errorMessage.includes('security') || 
          errorMessage.includes('XSS') || 
          errorMessage.includes('CSRF') || 
          errorMessage.includes('Content Security Policy')
        ) {
          // In production you might want to log these to a monitoring service
          console.warn('🚨 Security warning detected:', errorMessage);
        }
        originalError.apply(console, args);
      };
    }
    
    return () => {
      // Clean up security monitors
      if (cleanup) cleanup();
    };
  }, []);
  
  // This component doesn't render anything, it just sets up security
  return null;
};

export default ClientSecurityProvider;
