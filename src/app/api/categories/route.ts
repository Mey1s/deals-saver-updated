import { NextResponse } from 'next/server';
import { getCategoryNames } from '@/lib/products/queries';

export async function GET() {
  const categories = await getCategoryNames();
  return NextResponse.json(categories, {
    headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' },
  });
}
