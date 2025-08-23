import jwt from 'jsonwebtoken';

export interface AdminSessionPayload {
  role: 'admin' | 'regular';
  email: string;
}

const AUTH_SECRET = process.env.AUTH_SECRET || 'change-me-in-env';

export function createAdminSession(email: string, role: 'admin' | 'regular' = 'admin'): { token: string; maxAgeSeconds: number } {
  const payload: AdminSessionPayload = { role, email };
  const token = jwt.sign(payload, AUTH_SECRET, { algorithm: 'HS256', expiresIn: '7d' });
  return { token, maxAgeSeconds: 7 * 24 * 60 * 60 };
}

export function verifyAdminSession(token: string | undefined | null): AdminSessionPayload | null {
  if (!token) return null;
  
  // Ensure AUTH_SECRET is available
  if (!AUTH_SECRET || AUTH_SECRET === 'change-me-in-env') {
    console.error('AUTH_SECRET is not properly configured');
    return null;
  }
  
  try {
    const decoded = jwt.verify(token, AUTH_SECRET) as AdminSessionPayload;
    if (decoded && (decoded.role === 'admin' || decoded.role === 'regular') && typeof decoded.email === 'string') {
      return decoded;
    }
    return null;
  } catch (error) {
    console.error('JWT verification failed:', error);
    return null;
  }
}


