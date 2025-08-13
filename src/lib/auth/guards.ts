import { cookies } from 'next/headers';
import { verifyAdminSession } from './session';

export async function requireAdmin(): Promise<{ ok: true; email: string } | { ok: false }> {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_session')?.value;
  const payload = verifyAdminSession(token);
  if (payload && payload.role === 'admin') return { ok: true, email: payload.email };
  return { ok: false };
}

export async function getCurrentUser(): Promise<
  | { isAuthenticated: true; email: string; role: 'admin' | 'regular' }
  | { isAuthenticated: false }
> {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_session')?.value;
  const payload = verifyAdminSession(token);
  if (payload) return { isAuthenticated: true, email: payload.email, role: payload.role };
  return { isAuthenticated: false };
}


