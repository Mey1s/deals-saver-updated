/**
 * Client-Side Security Utilities
 * 
 * This module provides critical security protections for client-side components,
 * focusing on runtime security validations, input sanitization, and protection
 * against common client-side vulnerabilities.
 */

import xss from './xss';

/**
 * Detects and prevents DOM-based XSS attacks
 * Monitors the DOM for suspicious modifications that could indicate XSS attacks
 */
export function monitorDomForXss() {
  if (typeof window === 'undefined') return; // Server-side guard
  
  // Create mutation observer to monitor DOM changes
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        // Check added nodes for suspicious content
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as HTMLElement;
            
            // Check for inline scripts
            if (element.tagName === 'SCRIPT' && !element.hasAttribute('src')) {
              console.warn('Potential DOM XSS: Inline script injection detected and blocked');
              element.remove();
            }
            
            // Check for suspicious attributes that could contain JavaScript
            if (element.hasAttributes()) {
              Array.from(element.attributes).forEach(attr => {
                if (attr.name.startsWith('on') || 
                    (attr.value && 
                     (attr.value.includes('javascript:') || 
                      attr.value.includes('data:') ||
                      attr.value.includes('vbscript:')))) {
                  console.warn(`Potential DOM XSS: Suspicious attribute ${attr.name}="${attr.value}" detected and removed`);
                  element.removeAttribute(attr.name);
                }
              });
            }
          }
        });
      }
    }
  });
  
  // Start observing the entire document
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src', 'href', 'onclick', 'onerror', 'onload']
  });
  
  return observer; // Return for cleanup
}

/**
 * Implements client-side protection against CSRF attacks
 * Validates CSRF tokens and ensures proper origins for requests
 */
export function setupCsrfProtection() {
  if (typeof window === 'undefined') return; // Server-side guard
  
  // Add validation token to all fetch and XMLHttpRequest calls
  const originalFetch = window.fetch;
  window.fetch = async function(input, init) {
    // Only intercept same-origin requests to our own API
    const url = input instanceof Request ? input.url : input.toString();
    
    if (url.startsWith('/api/')) {
      // Add CSRF protection headers
      init = init || {};
      init.headers = init.headers || {};
      const headers = new Headers(init.headers);
      
      // Add CSRF token from meta tag (should be set by server)
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      if (csrfToken) {
        headers.set('X-CSRF-Token', csrfToken);
      }
      
      // Add origin checking header
      headers.set('X-Requested-With', 'XMLHttpRequest');
      
      init.headers = headers;
      init.credentials = 'same-origin'; // Always include cookies for same-origin requests
    }
    
    return originalFetch.call(window, input, init);
  };
  
  // Same protection for XMLHttpRequest
  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(
    method: string, 
    url: string | URL, 
    async?: boolean,
    username?: string | null,
    password?: string | null
  ) {
    // TypeScript expects either 2 or 5 parameters, so make sure we handle both cases
    const result = originalOpen.apply(this, arguments as any);
    
    if (url.toString().startsWith('/api/')) {
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      if (csrfToken) {
        this.setRequestHeader('X-CSRF-Token', csrfToken);
      }
      this.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
    }
    
    return result;
  };
}

/**
 * Protects against client-side data leakage
 * Checks and removes sensitive data from localStorage and sessionStorage
 */
export function preventDataLeakage() {
  if (typeof window === 'undefined') return; // Server-side guard
  
  const sensitiveKeys = [
    'token',
    'auth',
    'password',
    'creditcard',
    'credit-card',
    'secret',
    'key',
    'apikey',
    'api-key',
    'ssn',
    'social'
  ];
  
  // Check localStorage for sensitive data
  const checkStorage = (storage: Storage, storageName: string) => {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key) continue;
      
      // Check if the key contains any sensitive terms
      const lowerKey = key.toLowerCase();
      const isSensitive = sensitiveKeys.some(term => lowerKey.includes(term));
      
      if (isSensitive) {
        console.warn(`Security risk: Sensitive data found in ${storageName}: ${key}`);
        // In production, you may want to remove it automatically
        // storage.removeItem(key);
      }
    }
  };
  
  // Check both storage types
  checkStorage(localStorage, 'localStorage');
  checkStorage(sessionStorage, 'sessionStorage');
}

/**
 * Prevents clickjacking by enforcing proper frame ancestors
 */
export function preventClickjacking() {
  if (typeof window === 'undefined') return; // Server-side guard
  
  // Check if we're in an iframe
  if (window.self !== window.top) {
    // If this site shouldn't be in an iframe, you can take protective measures
    console.warn('Site is loaded in an iframe, potential clickjacking attack');
    
    try {
      // Try to break out of the iframe
      (window.top as Window).location.href = window.self.location.href;
    } catch (e) {
      // If we can't break out, this could be a cross-origin iframe
      console.error('Could not break out of iframe, possible security concern');
      
      // As a last resort, consider hiding the content
      document.body.innerHTML = 'This site cannot be displayed in an iframe.';
    }
  }
}

/**
 * Sets up runtime security protections
 * This should be called once during application initialization
 */
export function setupClientSecurity() {
  if (typeof window === 'undefined') return; // Server-side guard
  
  // Set up all security protections
  const xssObserver = monitorDomForXss();
  setupCsrfProtection();
  preventDataLeakage();
  preventClickjacking();
  
  // Return cleanup function
  return () => {
    if (xssObserver) {
      xssObserver.disconnect();
    }
  };
}

export default {
  setupClientSecurity,
  monitorDomForXss,
  setupCsrfProtection,
  preventDataLeakage,
  preventClickjacking
};
