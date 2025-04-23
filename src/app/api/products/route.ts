import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const searchParams = request.nextUrl.searchParams;
    const query: any = {};
    
    // Build query from URL parameters
    const category = searchParams.get('category');
    if (category) {
      query.category = category;
    }
    
    const minDiscount = searchParams.get('minDiscount');
    if (minDiscount) {
      query.discount = { $gte: parseInt(minDiscount) };
    }
    
    const searchTerm = searchParams.get('search');
    if (searchTerm) {
      query.$text = { $search: searchTerm };
    }
    
    // Parse pagination parameters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;
    
    // Parse sorting parameters
    let sort: any = { createdAt: -1 }; // Default sort: newest first
    const sortBy = searchParams.get('sortBy');
    if (sortBy === 'price-asc') {
      sort = { price: 1 };
    } else if (sortBy === 'price-desc') {
      sort = { price: -1 };
    } else if (sortBy === 'discount-desc') {
      sort = { discount: -1 };
    }
    
    // Count total number of matching products
    const total = await ProductModel.countDocuments(query);
    
    // Fetch products
    const products = await ProductModel.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
    
    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage,
        hasPrevPage
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
} 