import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, sessionCookieOptions } from '@/lib/auth/session';
import { getSession } from '@/lib/auth/guards';
import { audit } from '@/lib/admin/audit';
import { clientIp } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (session?.role === 'admin') await audit({ actor: session.email, action: 'auth.logout', ip: clientIp(request) });
  const response = NextResponse.json({ message: 'Logged out' });
  response.cookies.set(SESSION_COOKIE, '', sessionCookieOptions(0));
  return response;
}
