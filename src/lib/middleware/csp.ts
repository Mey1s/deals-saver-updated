/**
 * Content Security Policy (CSP) Middleware
 * 
 * This middleware implements a strong CSP policy to protect against XSS and other attacks.
 * It includes nonces for scripts and styles to allow specific inline scripts while blocking others.
 */

import { NextRequest, NextResponse } from 'next/server';

// Generate a random nonce for each request using Web Crypto API (compatible with Edge Runtime)
function generateNonce(): string {
  // Create a Uint8Array of 16 random bytes
  const buffer = new Uint8Array(16);
  crypto.getRandomValues(buffer);
  
  // Convert to base64
  return btoa(String.fromCharCode(...buffer));
}

// Build CSP policy with nonces
function buildCspPolicy(nonce: string): string {
  // Default CSP policy - strict but allows necessary functionality
  const policy = [
    // Default fallback - deny everything not explicitly allowed
    `default-src 'self'`,
    
    // Scripts - allow from self, specified CDNs, and with the generated nonce
    `script-src 'self' 'nonce-${nonce}' https://cdn.jsdelivr.net https://*.vercel-insights.com https://*.vercel-analytics.com https://*.vercel-scripts.com 'strict-dynamic'`,
    
    // Styles - self, inline styles with nonce, and Google Fonts
    `style-src 'self' 'nonce-${nonce}' https://fonts.googleapis.com`,
    
    // Images - self, data URIs, and common CDNs
    `img-src 'self' data: https://*.amazonaws.com https://*.media-amazon.com https://m.media-amazon.com https://images.unsplash.com blob:`,
    
    // Fonts - self and Google Fonts
    `font-src 'self' https://fonts.gstatic.com`,
    
    // Connect - self and APIs
    `connect-src 'self' https://*.vercel-insights.com https://*.vercel-analytics.com https://*.vercel-scripts.com https://va.vercel-scripts.com`,
    
    // Block embedding in iframes
    `frame-ancestors 'none'`,
    
    // Form submissions only to self
    `form-action 'self'`,
    
    // Media - self only
    `media-src 'self'`,
    
    // Object - block all
    `object-src 'none'`,
    
    // Base URI - only allow self
    `base-uri 'self'`,
    
    // Block use of eval() and similar
    `script-src-attr 'none'`,
  ];

  return policy.join('; ');
}

// Apply CSP headers to a response
export function withCsp(handler: (req: NextRequest) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    // Generate nonce
    const nonce = generateNonce();
    
    // Call the original handler
    const response = await handler(req);
    
    // Skip for non-HTML responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('text/html')) {
      return response;
    }
    
    // Get the HTML content
    const html = await response.text();
    
    // Replace __CSP_NONCE__ placeholders in the HTML with the actual nonce
    const modifiedHtml = html.replace(/__CSP_NONCE__/g, nonce);
    
    // Build CSP policy
    const cspPolicy = buildCspPolicy(nonce);
    
    // Create new response with the modified HTML and CSP header
    const newResponse = new Response(modifiedHtml, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
    
    // Add security headers
    newResponse.headers.set('Content-Security-Policy', cspPolicy);
    
    return newResponse as NextResponse;
  };
}

export default withCsp;
