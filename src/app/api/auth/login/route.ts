import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import UserModel from '@/lib/db/models/user';
import { createSession, SESSION_COOKIE, sessionCookieOptions } from '@/lib/auth/session';
import { clientIp, isRateLimited } from '@/lib/rateLimit';
import { audit } from '@/lib/admin/audit';

const invalidCredentials = () => NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  if (isRateLimited(`login:${ip}`, 10, 15 * 60 * 1000)) {
    return NextResponse.json({ message: 'Too many login attempts. Try again in a few minutes.' }, { status: 429 });
  }

  const body = (await request.json().catch(() => ({}))) as { email?: unknown; password?: unknown };
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password || email.length > 254 || password.length > 200) {
    return NextResponse.json({ message: 'Email and password are required' }, { status: 400 });
  }

  // Per-account limit too, so a distributed attack on one account is still throttled.
  if (isRateLimited(`login-account:${email}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ message: 'Too many login attempts. Try again later.' }, { status: 429 });
  }

  try {
    await connectDB();
    const user = await UserModel.findOne({ email }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password))) {
      await audit({ actor: email, action: 'auth.login_failed', ip });
      return invalidCredentials();
    }

    await UserModel.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
    if (user.role === 'admin') await audit({ actor: user.email, action: 'auth.login', ip });

    const response = NextResponse.json({ message: 'Logged in', role: user.role });
    response.cookies.set(SESSION_COOKIE, createSession(user.email, user.role, user.sessionVersion ?? 0), sessionCookieOptions());
    return response;
  } catch (error) {
    console.error('[auth] login failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ message: 'Login is temporarily unavailable' }, { status: 503 });
  }
}
