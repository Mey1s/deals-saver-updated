import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { sanitizeInput } from '@/lib/middleware/security';
import { requireAdmin } from '@/lib/auth/guards';
import { CATEGORY_NAMES } from '@/constants/categories';

// Add API key validation
const API_KEY = process.env.API_KEY || 'default-secure-key-for-dev-only';

// Define input validators
const validateUrl = (url: string): boolean => {
  try {
    const parsedUrl = new URL(url);
    return ['http:', 'https:'].includes(parsedUrl.protocol);
  } catch {
    return false;
  }
};

const validatePrice = (price: number): boolean => {
  return typeof price === 'number' && price >= 0 && price < 100000;
};

const validateAsin = (asin: string): boolean => {
  return /^[A-Z0-9]{10}$/.test(asin);
};

// Attempt to expand shortened affiliate URLs (e.g., amzn.to) and extract ASIN
async function resolveFinalUrl(inputUrl: string): Promise<string> {
  try {
    // Try HEAD first to follow redirects cheaply
    const headRes = await fetch(inputUrl, { method: 'HEAD', redirect: 'follow' });
    if (headRes && headRes.url) return headRes.url;
  } catch {}
  try {
    // Fallback to GET if HEAD is not supported
    const getRes = await fetch(inputUrl, { method: 'GET', redirect: 'follow' });
    if (getRes && getRes.url) return getRes.url;
  } catch {}
  return inputUrl;
}

function extractAsinFromUrl(url: string): string | null {
  const upper = url.toUpperCase();
  const patterns = [
    /\/DP\/([A-Z0-9]{10})(?:[\/?#]|$)/,
    /\/GP\/PRODUCT\/([A-Z0-9]{10})(?:[\/?#]|$)/,
    /\/PRODUCT\/([A-Z0-9]{10})(?:[\/?#]|$)/,
    /[?&#]ASIN=([A-Z0-9]{10})(?:[&#]|$)/,
    /\b([A-Z0-9]{10})\b/,
  ];
  for (const p of patterns) {
    const m = upper.match(p);
    if (m && m[1]) return m[1];
  }
  return null;
}

function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/');
}

function normalizeCategory(input: string): string {
  const decoded = decodeHtmlEntities(String(input || '').trim());
  const found = CATEGORY_NAMES.find(
    (name) => name.toLowerCase() === decoded.toLowerCase()
  );
  return found || decoded;
}

// For plain text fields, avoid HTML-encoding. Strip tags and normalize whitespace.
function sanitizePlainText(input: unknown): string {
  if (input == null) return '';
  const str = String(input);
  return str
    .replace(/<[^>]*>/g, '') // strip HTML tags
    .replace(/[\u0000-\u001F\u007F]/g, '') // remove control chars
    .replace(/\s+/g, ' ') // normalize whitespace
    .trim();
}

export async function POST(request: NextRequest) {
  try {
    // Allow either admin session or API key for server-to-server
    const admin = await requireAdmin();
    const authHeader = request.headers.get('Authorization');
    const apiKey = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : null;
    if (!admin.ok && apiKey !== API_KEY) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    // Rate limiting can be added here, but we've implemented it in middleware
    
    await connectDB();
    
    // Parse and validate input data
    let data;
    try {
      data = await request.json();
    } catch (e) {
      return NextResponse.json(
        { message: 'Invalid JSON payload' },
        { status: 400 }
      );
    }
    
    // Validate required fields (asin can be derived from affiliateLink)
    const requiredFields = ['title', 'description', 'price', 'category', 'imageUrls', 'affiliateLink'];
    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json({ message: `Missing required field: ${field}` }, { status: 400 });
      }
    }
    
    // Derive a valid ASIN if needed
    let asin: string | null = typeof data.asin === 'string' ? data.asin : null;
    if (!asin || !validateAsin(asin)) {
      // Try extracting directly
      asin = extractAsinFromUrl(data.affiliateLink);
      if (!asin) {
        // Try to resolve redirects first (shortened URLs), then extract
        const finalUrl = await resolveFinalUrl(data.affiliateLink);
        asin = extractAsinFromUrl(finalUrl);
      }
    }
    if (!asin || !validateAsin(asin)) {
      return NextResponse.json({ message: 'Invalid ASIN format' }, { status: 400 });
    }
    
    if (!validatePrice(data.price)) {
      return NextResponse.json({ message: 'Invalid price value' }, { status: 400 });
    }
    
    if (data.originalPrice && !validatePrice(data.originalPrice)) {
      return NextResponse.json({ message: 'Invalid original price value' }, { status: 400 });
    }
    
    // Validate affiliate link and image URLs
    if (!validateUrl(data.affiliateLink)) {
      return NextResponse.json({ message: 'Invalid affiliate link' }, { status: 400 });
    }
    
    if (!Array.isArray(data.imageUrls) || data.imageUrls.length === 0) {
      return NextResponse.json({ message: 'At least one image URL is required' }, { status: 400 });
    }
    
    for (const url of data.imageUrls) {
      if (!validateUrl(url)) {
        return NextResponse.json({ message: 'Invalid image URL format' }, { status: 400 });
      }
    }
    
    // Sanitize text inputs to prevent XSS
    const sanitizedData = {
      ...data,
      asin,
      uniqueId: asin,
      title: sanitizePlainText(data.title),
      description: sanitizePlainText(data.description),
      // keep category as a normalized, human label (no HTML entities)
      category: normalizeCategory(data.category)
    };
    
    // Set videoUrls to empty array if not provided
    if (!sanitizedData.videoUrls) {
      sanitizedData.videoUrls = [];
    } else if (Array.isArray(sanitizedData.videoUrls)) {
      // Validate video URLs if provided
      for (const url of sanitizedData.videoUrls) {
        if (!validateUrl(url)) {
          return NextResponse.json({ message: 'Invalid video URL format' }, { status: 400 });
        }
      }
    }
    
    // Check if product with this ASIN already exists
    const existingProduct = await ProductModel.findOne({ asin: sanitizedData.asin });
    if (existingProduct) {
      return NextResponse.json(
        { message: 'A product with this ASIN already exists' },
        { status: 409 }
      );
    }
    
    // Calculate discount if not provided
    if (!sanitizedData.discount && sanitizedData.originalPrice && sanitizedData.originalPrice > sanitizedData.price) {
      sanitizedData.discount = Math.round(((sanitizedData.originalPrice - sanitizedData.price) / sanitizedData.originalPrice) * 100);
    }
    
    // Create the product
    const product = await ProductModel.create(sanitizedData);
    
    return NextResponse.json(
      { message: 'Product created successfully', product },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating product:', error);
    // Don't expose detailed error messages to client
    return NextResponse.json(
      { message: 'Failed to create product' },
      { status: 500 }
    );
  }
} 