import { NextRequest, NextResponse } from 'next/server';
import { createAdminSession } from '@/lib/auth/session';
import connectDB from '@/lib/db/connect';
import UserModel from '@/lib/db/models/user';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { email, password } = body as { email?: string; password?: string };

    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password required' }, { status: 400 });
    }

    let userAuthAttempted = false;
    try {
      await connectDB();
      if (process.env.NODE_ENV !== 'production') {
        const mongoose = (await import('mongoose')).default;
        console.log('[auth] connected db name=', mongoose.connection.name, 'host=', mongoose.connection.host);
        const total = await UserModel.estimatedDocumentCount().catch(() => -1);
        console.log('[auth] users collection count ~', total);
      }
      // Try DB user first (case-insensitive email match to support manually inserted docs)
      const emailInput = email.trim();
      const passwordInput = password.trim();
      const escaped = emailInput.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const ciEmail = new RegExp(`^${escaped}$`, 'i');
      if (process.env.NODE_ENV !== 'production') {
        console.log('[auth] login attempt for', emailInput);
      }
      const user = await UserModel.findOne({ email: ciEmail }).select('+passwordHash');
      if (!user && process.env.NODE_ENV !== 'production') {
        const sample = await UserModel.findOne({}).select('email role').lean().catch(() => null);
        console.log('[auth] user not found; sample user doc=', sample);
      }
      if (user) {
        userAuthAttempted = true;
        if (process.env.NODE_ENV !== 'production') {
          console.log('[auth] user found role=', user.role, 'hasPasswordHash=', Boolean((user as any).passwordHash));
        }
        const ok = await user.comparePassword(passwordInput);
        if (process.env.NODE_ENV !== 'production') {
          console.log('[auth] password match =', ok);
        }
        if (!ok) {
          return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
        }
        const { token, maxAgeSeconds } = createAdminSession(user.email, user.role);
        const response = NextResponse.json({ message: 'Logged in', role: user.role }, { status: 200 });
        response.cookies.set('admin_session', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
          path: '/',
          maxAge: maxAgeSeconds,
        });
        return response;
      }
    } catch (e) {
      console.error('Login DB error:', e);
    }

    return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
  } catch (err) {
    return NextResponse.json({ message: 'Login failed' }, { status: 500 });
  }
}

// Optional: provide GET to make route discovery easier during dev
export async function GET() {
  return NextResponse.json({ message: 'Use POST for /api/auth/login' }, { status: 405 });
}


