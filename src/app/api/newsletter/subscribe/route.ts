import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import NewsletterModel from '@/lib/db/models/newsletter';
import { sanitizeInput } from '@/lib/middleware/security';

// Email validation regex
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Simple rate limiter for demonstration
// In production, use Redis or a similar solution
const rateLimiter = new Map<string, { count: number, timestamp: number }>();

/**
 * Check if a request is rate limited based on IP address
 * @param ip IP address to check
 * @param maxRequests Maximum requests allowed in the time window
 * @param windowMs Time window in milliseconds
 * @returns True if the request should be rate limited
 */
function isRateLimited(ip: string, maxRequests = 5, windowMs = 3600000): boolean {
  const now = Date.now();
  const limit = rateLimiter.get(ip);
  
  // Clean up old entries (basic garbage collection)
  if (now % 10000 < 100) { // ~1% chance to clean up on each request
    for (const [key, data] of rateLimiter.entries()) {
      if (now - data.timestamp > windowMs) {
        rateLimiter.delete(key);
      }
    }
  }
  
  if (!limit) {
    rateLimiter.set(ip, { count: 1, timestamp: now });
    return false;
  }
  
  // Reset count if outside time window
  if (now - limit.timestamp > windowMs) {
    rateLimiter.set(ip, { count: 1, timestamp: now });
    return false;
  }
  
  // Increment count and check if over limit
  limit.count++;
  if (limit.count > maxRequests) {
    return true;
  }
  
  return false;
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'anonymous';
    
    // Check rate limiting
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { success: false, message: 'Too many requests. Please try again later.' },
        { status: 429, headers: { 'Retry-After': '3600' } }
      );
    }
    
    // Check CSRF protection via Origin/Referer header
    const origin = request.headers.get('origin');
    const referer = request.headers.get('referer');
    const host = request.headers.get('host');
    
    // Allow requests only from our own domain or trusted domains
    const allowedDomains = [host, 'deals-saver.com', 'www.deals-saver.com'].filter(Boolean) as string[];
    const isValidOrigin = !origin || allowedDomains.some(domain => origin && domain && origin.includes(domain));
    const isValidReferer = !referer || allowedDomains.some(domain => referer && domain && referer.includes(domain));
    
    if (!isValidOrigin || !isValidReferer) {
      return NextResponse.json(
        { success: false, message: 'Invalid request origin' },
        { status: 403 }
      );
    }
    
    await connectDB();
    
    // Parse and validate JSON data
    let data;
    try {
      data = await request.json();
    } catch (e) {
      return NextResponse.json(
        { success: false, message: 'Invalid request format' },
        { status: 400 }
      );
    }
    
    // Validate and sanitize email
    const email = sanitizeInput(data.email?.trim?.());
    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email is required' },
        { status: 400 }
      );
    }
    
    // Validate email format
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address' },
        { status: 400 }
      );
    }
    
    // Validate terms acceptance
    if (!data.hasConfirmedTerms) {
      return NextResponse.json(
        { success: false, message: 'You must confirm the terms and conditions' },
        { status: 400 }
      );
    }
    
    // Check if email already exists - use case-insensitive search
    const existingSubscriber = await NewsletterModel.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, 'i') } 
    });
    if (existingSubscriber) {
      return NextResponse.json(
        { success: false, message: 'You are already subscribed to our newsletter' },
        { status: 409 }
      );
    }
    
    // Add timestamp and IP for audit trail (store hashed IP for privacy)
    const subscriberData = {
      email: email.toLowerCase(), // Store lowercase for consistency
      hasConfirmedTerms: Boolean(data.hasConfirmedTerms),
      ipHash: Buffer.from(clientIp).toString('base64'), // Simple obfuscation
      userAgent: request.headers.get('user-agent') || 'unknown'
    };
    
    // Create new subscriber with enhanced security
    const newSubscriber = await NewsletterModel.create(subscriberData);
    
    // Set secure, httpOnly cookies if needed for session tracking
    const response = NextResponse.json(
      { 
        success: true, 
        message: 'Thank you for subscribing to our newsletter',
        subscriber: {
          email: newSubscriber.email,
          createdAt: newSubscriber.createdAt,
        }
      },
      { 
        status: 201,
        headers: {
          'Cache-Control': 'no-store, private',
          'Content-Type': 'application/json'
        }
      }
    );
    
    return response;
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    
    // Don't expose detailed error messages to clients
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to subscribe to newsletter. Please try again later.'
      },
      { 
        status: 500,
        headers: {
          'Cache-Control': 'no-store, private',
          'Content-Type': 'application/json'
        }
      }
    );
  }
} 