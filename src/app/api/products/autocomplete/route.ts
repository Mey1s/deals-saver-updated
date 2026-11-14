import { NextRequest, NextResponse } from 'next/server';
import { getAutocompleteSuggestions } from '@/lib/products/queries';

export async function GET(request: NextRequest) {
  const term = request.nextUrl.searchParams.get('q')?.trim().slice(0, 100) ?? '';
  if (term.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }
  const suggestions = await getAutocompleteSuggestions(term);
  return NextResponse.json(
    { suggestions },
    { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=120' } }
  );
}
