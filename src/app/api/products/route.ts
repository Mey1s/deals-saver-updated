import { NextRequest, NextResponse } from 'next/server';
import { parseProductFilters } from '@/lib/products/filters';
import { listProducts } from '@/lib/products/queries';

export async function GET(request: NextRequest) {
  const filters = parseProductFilters(request.nextUrl.searchParams);
  const limitParam = Number.parseInt(request.nextUrl.searchParams.get('limit') ?? '', 10);
  const limit = Number.isNaN(limitParam) ? undefined : Math.min(Math.max(limitParam, 1), 50);

  const result = await listProducts(filters, limit);
  return NextResponse.json(result, {
    headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' },
  });
}
