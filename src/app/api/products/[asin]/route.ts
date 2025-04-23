import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';

export async function GET(
  request: NextRequest,
  { params }: { params: { asin: string } }
) {
  try {
    await connectDB();
    
    const { asin } = params;
    
    const product = await ProductModel.findOne({ asin }).lean();
    
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(product);
  } catch (error) {
    console.error(`Error fetching product with ASIN ${params.asin}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
} 