import { cookies } from 'next/headers';
import { verifyAdminSession } from './session';

export async function requireAdmin(): Promise<{ ok: true; email: string } | { ok: false }> {
  try {
    const debug = process.env.DEBUG_ADMIN === 'true';
    
    if (debug) {
      console.log('[requireAdmin] Starting admin check');
      console.log('[requireAdmin] Environment:', process.env.NODE_ENV);
      console.log('[requireAdmin] Has AUTH_SECRET:', Boolean(process.env.AUTH_SECRET));
    }
    
    const cookieStore = await cookies();
    if (debug) console.log('[requireAdmin] Got cookie store');
    
    const token = cookieStore.get('admin_session')?.value;
    if (debug) console.log('[requireAdmin] Has token:', Boolean(token));
    
    const payload = verifyAdminSession(token);
    if (debug) console.log('[requireAdmin] Token verification result:', payload ? 'valid' : 'invalid');
    
    if (payload && payload.role === 'admin') {
      if (debug) console.log('[requireAdmin] Admin verified successfully');
      return { ok: true, email: payload.email };
    }
    
    if (debug) console.log('[requireAdmin] Admin verification failed');
    return { ok: false };
  } catch (error) {
    console.error('[requireAdmin] Error:', error);
    console.error('[requireAdmin] Error stack:', (error as Error)?.stack);
    return { ok: false };
  }
}

export async function getCurrentUser(): Promise<
  | { isAuthenticated: true; email: string; role: 'admin' | 'regular' }
  | { isAuthenticated: false }
> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session')?.value;
    const payload = verifyAdminSession(token);
    if (payload) return { isAuthenticated: true, email: payload.email, role: payload.role };
    return { isAuthenticated: false };
  } catch (error) {
    console.error('Error in getCurrentUser:', error);
    return { isAuthenticated: false };
  }
}


