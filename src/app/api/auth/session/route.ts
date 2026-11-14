import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/guards';

export async function GET() {
  const session = await getSession();
  return NextResponse.json(
    session
      ? { isAuthenticated: true, isAdmin: session.role === 'admin', role: session.role, email: session.email }
      : { isAuthenticated: false, isAdmin: false },
    { headers: { 'Cache-Control': 'no-store, private' } }
  );
}
