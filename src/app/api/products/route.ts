import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { sanitizeInput } from '@/lib/middleware/security';

// Safely parse pagination parameters
function safeParseInt(value: string | null, defaultValue: number, min: number, max: number): number {
  if (value === null) return defaultValue;
  const parsed = parseInt(value);
  if (isNaN(parsed)) return defaultValue;
  return Math.min(Math.max(parsed, min), max);
}

// Validate and sanitize string parameters
function sanitizeStringParam(value: string | null): string | null {
  if (!value) return null;
  return sanitizeInput(value);
}

// Allowed sort values for validation
const ALLOWED_SORT_VALUES = ['newest', 'price-asc', 'price-desc', 'discount-desc'];

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const searchParams = request.nextUrl.searchParams;
    const query: any = {};
    
    // Build query from URL parameters with validation and sanitization
    const category = sanitizeStringParam(searchParams.get('category'));
    if (category) {
      query.category = category;
    }
    
    // Safely parse numeric parameters
    const minDiscount = safeParseInt(searchParams.get('minDiscount'), 0, 0, 100);
    if (minDiscount > 0) { // Only apply if greater than 0
      query.discount = { $gte: minDiscount };
    }
    
    // Sanitize search term to prevent NoSQL injection
    const searchTerm = sanitizeStringParam(searchParams.get('search'));
    if (searchTerm) {
      // Use text search only for longer search terms to avoid performance issues
      if (searchTerm.length >= 3) {
        query.$text = { $search: searchTerm };
      } else {
        // For shorter terms, use a simple title search
        query.title = { $regex: searchTerm, $options: 'i' };
      }
    }
    
    // Parse pagination parameters with safety limits
    const page = safeParseInt(searchParams.get('page'), 1, 1, 1000);
    const limit = safeParseInt(searchParams.get('limit'), 10, 1, 50); // Limit max items per page
    const skip = (page - 1) * limit;
    
    // Parse sorting parameters with validation
    let sort: any = { createdAt: -1 }; // Default sort: newest first
    const sortBy = searchParams.get('sortBy');
    if (sortBy && ALLOWED_SORT_VALUES.includes(sortBy)) {
      if (sortBy === 'price-asc') {
        sort = { price: 1 };
      } else if (sortBy === 'price-desc') {
        sort = { price: -1 };
      } else if (sortBy === 'discount-desc') {
        sort = { discount: -1 };
      }
    }
    
    // Add timeout to prevent long-running queries
    const queryOptions = {
      maxTimeMS: 5000 // 5 second timeout
    };
    
    // Count total number of matching products with timeout
    const total = await ProductModel.countDocuments(query, queryOptions);
    
    // Enforce reasonable limits
    const safeLimit = Math.min(limit, 50);
    const safePage = total > 0 ? Math.min(page, Math.ceil(total / safeLimit)) : 1;
    const safeSkip = (safePage - 1) * safeLimit;
    
    // Fetch products with proper projection to limit returned fields
    const products = await ProductModel.find(query, {
      _id: 1,
      asin: 1,
      title: 1,
      price: 1,
      originalPrice: 1,
      discount: 1,
      category: 1,
      imageUrls: 1,
      affiliateLink: 1,
      createdAt: 1
    }, queryOptions)
      .sort(sort)
      .skip(safeSkip)
      .limit(safeLimit)
      .lean();
    
    // Calculate pagination info
    const totalPages = Math.ceil(total / safeLimit);
    const hasNextPage = safePage < totalPages;
    const hasPrevPage = safePage > 1;
    
    return NextResponse.json({
      products,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages,
        hasNextPage,
        hasPrevPage
      }
    }, {
      headers: {
        // Add cache control headers
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=300'
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    // Don't expose error details to clients
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
} 