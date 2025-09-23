import jwt from 'jsonwebtoken';

export interface AdminSessionPayload {
  role: 'admin' | 'regular';
  email: string;
}

const AUTH_SECRET = process.env.AUTH_SECRET;

if (!AUTH_SECRET || AUTH_SECRET === 'change-me-in-env') {
  throw new Error('AUTH_SECRET environment variable must be set to a secure random string');
}

export function createAdminSession(email: string, role: 'admin' | 'regular' = 'admin'): { token: string; maxAgeSeconds: number } {
  const payload: AdminSessionPayload = { role, email };
  const token = jwt.sign(payload, AUTH_SECRET!, { algorithm: 'HS256', expiresIn: '7d' });
  return { token, maxAgeSeconds: 7 * 24 * 60 * 60 };
}

export function verifyAdminSession(token: string | undefined | null): AdminSessionPayload | null {
  const debug = process.env.DEBUG_ADMIN === 'true';
  
  if (debug) {
    console.log('[verifyAdminSession] Starting verification');
    console.log('[verifyAdminSession] Has token:', Boolean(token));
  }
  
  if (!token) {
    if (debug) console.log('[verifyAdminSession] No token provided');
    return null;
  }
  
  // Ensure AUTH_SECRET is available
  if (debug) {
    console.log('[verifyAdminSession] AUTH_SECRET configured:', Boolean(AUTH_SECRET && AUTH_SECRET !== 'change-me-in-env'));
  }
  if (!AUTH_SECRET || AUTH_SECRET === 'change-me-in-env') {
    console.error('[verifyAdminSession] AUTH_SECRET is not properly configured');
    return null;
  }
  
  try {
    if (debug) console.log('[verifyAdminSession] Attempting JWT verification');
    const decoded = jwt.verify(token, AUTH_SECRET!) as AdminSessionPayload;
    
    if (debug) {
      console.log('[verifyAdminSession] JWT decoded successfully');
      console.log('[verifyAdminSession] Decoded role:', decoded?.role);
      console.log('[verifyAdminSession] Decoded email present:', Boolean(decoded?.email));
    }
    
    if (decoded && (decoded.role === 'admin' || decoded.role === 'regular') && typeof decoded.email === 'string') {
      if (debug) console.log('[verifyAdminSession] Session verification successful');
      return decoded;
    }
    
    if (debug) console.log('[verifyAdminSession] Invalid session payload structure');
    return null;
  } catch (error) {
    console.error('[verifyAdminSession] JWT verification failed:', error);
    if (debug) {
      console.error('[verifyAdminSession] Error type:', (error as Error)?.name);
      console.error('[verifyAdminSession] Error message:', (error as Error)?.message);
    }
    return null;
  }
}


