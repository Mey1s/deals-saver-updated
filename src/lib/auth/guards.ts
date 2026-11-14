import { cache } from 'react';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db/connect';
import UserModel from '@/lib/db/models/user';
import { SESSION_COOKIE, verifySession, type SessionPayload } from './session';

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  return verifySession(cookieStore.get(SESSION_COOKIE)?.value);
}

export type AdminCheck = { ok: true; email: string; id: string; name: string } | { ok: false };

/**
 * Verify the signed session AND re-check the account in the database, so that
 * removing an admin, changing a password or "sign out everywhere" takes effect
 * immediately instead of when the 7-day token expires. Fails closed when the
 * database is unreachable. Cached per request.
 */
export const requireAdmin = cache(async (): Promise<AdminCheck> => {
  const session = await getSession();
  if (session?.role !== 'admin') return { ok: false };
  try {
    await connectDB();
    const user = await UserModel.findOne({ email: session.email }).select('role name sessionVersion').lean();
    if (!user || user.role !== 'admin' || (user.sessionVersion ?? 0) !== session.sv) return { ok: false };
    return { ok: true, email: session.email, id: String(user._id), name: user.name };
  } catch (error) {
    console.error('[auth] admin check failed:', error instanceof Error ? error.message : error);
    return { ok: false };
  }
});

/** Only allow same-site relative redirects (blocks `//evil.com` and absolute URLs). */
export function safeRedirectPath(value: string | null | undefined, fallback = '/admin'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  return value;
}
