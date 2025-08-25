import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guards';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    const cookies = request.cookies.getAll();
    
    return NextResponse.json({
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      authentication: user,
      cookies: cookies.map(c => ({ name: c.name, hasValue: !!c.value })),
      hasAuthSecret: !!process.env.AUTH_SECRET,
      authSecretLength: process.env.AUTH_SECRET?.length || 0,
    });
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to check auth status',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
