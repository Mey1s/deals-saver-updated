/**
 * XSS Protection Utilities
 * 
 * This library provides comprehensive XSS (Cross-Site Scripting) protection for the application,
 * focusing on sanitizing user inputs and outputs to prevent injection attacks.
 */

// Regular expressions for detecting potential XSS attacks
const XSS_PATTERNS = [
  /javascript:/i,
  /data:/i,
  /vbscript:/i,
  /on\w+=/i,
  /<script/i,
  /&#/i, // Hex encoding
  /\\u00/i, // Unicode escapes
  /<iframe/i,
  /<embed/i,
  /<object/i,
  /<img[^>]+onerror/i,
  /<svg/i,
  /document\./i,
  /\.\(this\)/i,
];

/**
 * Sanitizes a string to prevent XSS attacks
 * @param input Input string to sanitize
 * @returns Sanitized string safe for rendering
 */
export function sanitize(input: string): string {
  if (!input) return '';
  
  // Convert to string if not already
  const str = String(input);
  
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Checks if a string potentially contains an XSS attack
 * @param input Input string to check
 * @returns True if potential XSS detected
 */
export function containsXss(input: string): boolean {
  if (!input) return false;
  
  // Convert to string if not already
  const str = String(input);
  
  // Check against XSS patterns
  return XSS_PATTERNS.some(pattern => pattern.test(str));
}

/**
 * Sanitizes HTML allowing only safe tags and attributes
 * For use when you need to allow limited HTML formatting
 * @param html HTML string to sanitize
 * @returns Sanitized HTML string
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';
  
  // Simple HTML sanitizer - for production, use DOMPurify or similar library
  const allowedTags = ['p', 'br', 'b', 'i', 'em', 'strong', 'u', 'ul', 'ol', 'li'];
  const allowedAttrs = ['href', 'target'];
  
  // Remove all tags except allowed ones
  let result = html;
  
  // Remove scripts and dangerous tags entirely
  result = result.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  result = result.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
  result = result.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '');
  result = result.replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '');
  
  // Remove on* event handlers
  result = result.replace(/\s*on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, '');
  
  // Remove javascript: URLs
  result = result.replace(/javascript:[^\s>]*/gi, '');
  
  // Keep only allowed tags
  const tagsToStrip = new RegExp(`<(?!\/?(?:${allowedTags.join('|')})\b)[^>]+>`, 'gi');
  result = result.replace(tagsToStrip, '');
  
  // Keep only allowed attributes
  const allTagsPattern = new RegExp(`<(${allowedTags.join('|')})\\b([^>]*)>`, 'gi');
  result = result.replace(allTagsPattern, (match: string, tag: string, attrs: string) => {
    const cleanAttrs = attrs.replace(/(\w+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, (_attrMatch: string, name: string, value: string) => {
      if (allowedAttrs.includes(name.toLowerCase())) {
        // For href attributes, ensure no javascript: URLs
        if (name.toLowerCase() === 'href') {
          value = value.replace(/^["']?javascript:/i, '');
        }
        return `${name}=${value}`;
      }
      return '';
    });
    
    return `<${tag}${cleanAttrs}>`;
  });
  
  return result;
}

/**
 * Decodes common HTML entities back to their literal characters
 * Use this when rendering text that was previously HTML-encoded
 */
export function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/');
}

/**
 * Creates a nonce for use with Content Security Policy
 * @returns Random nonce string
 */
export function generateNonce(): string {
  const array = new Uint8Array(16);
  
  if (typeof window === 'undefined') {
    // Server-side: use Node.js crypto
    const crypto = require('crypto');
    return crypto.randomBytes(16).toString('base64');
  } else {
    // Client-side: use Web Crypto API
    window.crypto.getRandomValues(array);
    return btoa(String.fromCharCode.apply(null, Array.from(array)));
  }
}

/**
 * Safely creates a URL by validating and sanitizing the input
 * @param url URL to sanitize
 * @returns Safe URL or empty string if invalid
 */
export function safeUrl(url: string): string {
  if (!url) return '';
  
  // Check for javascript: protocol and other unsafe protocols
  if (/^(javascript|data|vbscript|file):/i.test(url)) {
    return '';
  }
  
  // Allow relative URLs (starting with / or no protocol)
  if (url.startsWith('/') || !url.includes('://')) {
    // For relative URLs, just check for dangerous patterns
    if (containsXss(url)) {
      return '';
    }
    return url;
  }
  
  try {
    // Validate URL format for absolute URLs
    const parsedUrl = new URL(url);
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return '';
    }
    return url;
  } catch (e) {
    // If URL is invalid, return empty string
    return '';
  }
}

/**
 * React component property sanitizer
 * Provides a way to safely sanitize props before rendering
 * @param props Object containing props to sanitize
 * @returns Sanitized props object
 */
export function sanitizeProps<T extends Record<string, unknown>>(props: T): T {
  const out: Record<string, unknown> = { ...props };

  // Sanitize string props
  for (const key of Object.keys(out)) {
    const val = out[key];
    if (typeof val === 'string') {
      const lower = key.toLowerCase();
      out[key] = lower.includes('html') || lower.includes('content') ? sanitizeHtml(val) : sanitize(val);
    }
  }

  // Sanitize specific props that might contain user input
  const maybe = out as { dangerouslySetInnerHTML?: { __html?: unknown }; href?: unknown; src?: unknown };
  const innerHtml = maybe.dangerouslySetInnerHTML?.__html;
  if (typeof innerHtml === 'string') {
    maybe.dangerouslySetInnerHTML = { __html: sanitizeHtml(innerHtml) };
  }

  // Sanitize href/src attributes with proper narrowing
  if (typeof maybe.href === 'string') {
    maybe.href = safeUrl(maybe.href);
  }
  if (typeof maybe.src === 'string') {
    maybe.src = safeUrl(maybe.src);
  }

  return out as T;
}

export default {
  sanitize,
  containsXss,
  sanitizeHtml,
  decodeHtmlEntities,
  generateNonce,
  safeUrl,
  sanitizeProps
};
