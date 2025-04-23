import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';

export async function GET() {
  try {
    await connectDB();
    
    // Get all unique categories from products collection
    const categories = await ProductModel.aggregate([
      { $group: { _id: '$category' } },
      { $sort: { _id: 1 } },
      { $project: { category: '$_id', _id: 0 } }
    ]);
    
    return NextResponse.json(categories.map(item => item.category));
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
} 