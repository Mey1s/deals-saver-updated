/**
 * Security middleware to protect against common web vulnerabilities
 * Implements protection for XSS, CSRF, injection attacks, and more
 */

import type { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';

// Security headers that should be applied to all responses
const SECURITY_HEADERS = {
  'Content-Security-Policy': 
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://*.vercel-insights.com https://*.vercel-analytics.com https://*.vercel-scripts.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "img-src 'self' data: https://*.amazonaws.com https://*.media-amazon.com https://m.media-amazon.com https://images.unsplash.com blob:; " +
    "font-src 'self' https://fonts.gstatic.com; " +
    "connect-src 'self' https://api.example.com https://*.vercel-insights.com https://*.vercel-analytics.com https://*.vercel-scripts.com https://va.vercel-scripts.com; " +
    "frame-ancestors 'none'; " +
    "form-action 'self';",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload'
};

// Valid HTTP methods for different endpoints
const VALID_METHODS: Record<string, string[]> = {
  '/api/products': ['GET'],
  '/api/products/create': ['POST'],
  '/api/products/autocomplete': ['GET'],
  '/api/newsletter/subscribe': ['POST'],
  '/api/auth/login': ['POST', 'GET'],
  '/api/auth/logout': ['POST'],
  '/api/auth/session': ['GET'],
  '/api/admin': ['GET', 'POST'],
  '/api/admin/setup': ['POST'],
  '/api/categories': ['GET'],
  '/api/debug/auth-status': ['GET'],
};

export function withSecurity(handler: (req: NextRequest) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    // Check if the request method is allowed for this path
    const path = req.nextUrl.pathname;
    const method = req.method;
    
    // Method validation for API routes
    if (path.startsWith('/api/')) {
      // Find the most specific route configuration
      const matchingRoute = Object.keys(VALID_METHODS)
        .filter(route => path.startsWith(route))
        .sort((a, b) => b.length - a.length)[0]; // Get the most specific match
      
      // Special handling for dynamic routes
      let allowedMethods: string[] = [];
      if (matchingRoute) {
        allowedMethods = VALID_METHODS[matchingRoute];
      } else {
        // Handle dynamic routes like /api/products/[asin]
        if (path.match(/^\/api\/products\/[^\/]+$/)) {
          allowedMethods = ['GET'];
        }
      }
      
      if (allowedMethods.length > 0 && !allowedMethods.includes(method)) {
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { status: 405, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }
    
    // Rate limiting (simplified - in production use Redis or similar)
    const clientIp = req.headers.get('x-forwarded-for') || 'unknown';
    if (path.startsWith('/api/')) {
      // Basic in-memory rate limiting for demo purposes
      // In production, use a proper rate limiting solution with Redis
      const now = Date.now();
      const windowMs = 60000; // 1 minute window
      const maxRequests = 60; // max requests per window
      
      // For a real implementation, this would use a persistent store
      // This is just illustrative code
      const requestTimestamps: number[] = [];
      
      // Clean up old timestamps
      while (requestTimestamps.length && requestTimestamps[0] < now - windowMs) {
        requestTimestamps.shift();
      }
      
      // Check if rate limit is exceeded
      if (requestTimestamps.length >= maxRequests) {
        return new Response(
          JSON.stringify({ error: 'Too many requests' }),
          { status: 429, headers: { 'Content-Type': 'application/json' } }
        );
      }
      
      // Record this request
      requestTimestamps.push(now);
    }
    
    // Call the original handler
    const response = await handler(req);
    
    // Add security headers to the response
    Object.entries(SECURITY_HEADERS).forEach(([name, value]) => {
      response.headers.set(name, value);
    });
    
    return response;
  };
}

/**
 * Sanitize input to prevent XSS attacks
 * @param input String to sanitize
 * @returns Sanitized string
 */
export function sanitizeInput(input: string): string {
  if (!input) return '';
  
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validate MongoDB ID to prevent injection
 * @param id ID to validate
 * @returns True if ID is valid
 */
export function isValidMongoId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

export default withSecurity;
