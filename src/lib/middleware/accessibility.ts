/**
 * Middleware to enforce accessibility best practices
 * This middleware enhances server components with proper accessibility attributes
 */

import type { NextRequest, NextResponse } from 'next/server';

const ALLOWED_HTML_LANG_VALUES = ['en', 'es', 'he', 'ar']; // Supported languages

export function withAccessibility(handler: (req: NextRequest) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    const response = await handler(req);
    
    // Don't modify non-HTML responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('text/html')) {
      return response;
    }
    
    // Get HTML content
    const html = await response.text();
    
    // Add accessibility enhancements
    const enhancedHtml = html
      // Ensure valid lang attribute
      .replace(/<html(.*?)lang=["']([^"']+)["']/g, (match, attrs, lang) => {
        const validLang = ALLOWED_HTML_LANG_VALUES.includes(lang) ? lang : 'en';
        return `<html${attrs}lang="${validLang}"`;
      })
      // Add missing lang attribute if not present
      .replace(/<html(?![^>]*lang=)/g, '<html lang="en"')
      // Ensure proper heading hierarchy (avoid skipping levels)
      .replace(/<h([3-6])(.*?)>/g, (match, level, attrs) => {
        // This is a simplistic implementation - in a real app,
        // you'd need more sophisticated heading hierarchy management
        return match;
      });
    
    // Create a new response with the enhanced HTML
    const newResponse = new Response(enhancedHtml, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
    
    return newResponse as NextResponse;
  };
}

export default withAccessibility;
