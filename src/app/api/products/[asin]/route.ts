import { NextResponse } from 'next/server';
import { getProductByAsin } from '@/lib/products/queries';

export async function GET(_request: Request, { params }: { params: Promise<{ asin: string }> }) {
  const { asin } = await params;
  const normalized = asin.toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(normalized)) {
    return NextResponse.json({ error: 'Invalid ASIN' }, { status: 400 });
  }

  const product = await getProductByAsin(normalized);
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  return NextResponse.json(product);
}
