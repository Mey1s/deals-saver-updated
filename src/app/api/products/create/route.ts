import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const data = await request.json();
    
    // Validate required fields
    const requiredFields = ['asin', 'title', 'description', 'price', 'category', 'imageUrls', 'affiliateLink'];
    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json({ message: `Missing required field: ${field}` }, { status: 400 });
      }
    }
    
    // Set videoUrls to empty array if not provided
    if (!data.videoUrls) {
      data.videoUrls = [];
    }
    
    // Check if product with this ASIN already exists
    const existingProduct = await ProductModel.findOne({ asin: data.asin });
    if (existingProduct) {
      return NextResponse.json(
        { message: 'A product with this ASIN already exists' },
        { status: 409 }
      );
    }
    
    // Calculate discount if not provided
    if (!data.discount && data.originalPrice && data.originalPrice > data.price) {
      data.discount = Math.round(((data.originalPrice - data.price) / data.originalPrice) * 100);
    }
    
    // Create the product
    const product = await ProductModel.create(data);
    
    return NextResponse.json(
      { message: 'Product created successfully', product },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { message: 'Failed to create product', error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 