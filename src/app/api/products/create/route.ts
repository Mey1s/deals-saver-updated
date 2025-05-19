import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { sanitizeInput } from '@/lib/middleware/security';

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

export async function POST(request: NextRequest) {
  try {
    // Validate API key for authorization
    const authHeader = request.headers.get('Authorization');
    const apiKey = authHeader?.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null;
    
    if (!apiKey || apiKey !== API_KEY) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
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
    
    // Validate required fields
    const requiredFields = ['asin', 'title', 'description', 'price', 'category', 'imageUrls', 'affiliateLink'];
    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json({ message: `Missing required field: ${field}` }, { status: 400 });
      }
    }
    
    // Validate data types and ranges
    if (!validateAsin(data.asin)) {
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
      title: sanitizeInput(data.title),
      description: sanitizeInput(data.description),
      category: sanitizeInput(data.category)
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