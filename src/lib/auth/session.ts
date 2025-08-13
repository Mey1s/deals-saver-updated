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
  try {
    const decoded = jwt.verify(token, AUTH_SECRET) as AdminSessionPayload;
    if (decoded && (decoded.role === 'admin' || decoded.role === 'regular') && typeof decoded.email === 'string') {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}


