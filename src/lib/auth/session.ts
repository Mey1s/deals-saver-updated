import jwt from 'jsonwebtoken';

export type UserRole = 'admin' | 'regular';

export interface SessionPayload {
  role: UserRole;
  email: string;
  /** Session version. Bumping the user's `sessionVersion` revokes every token issued before. */
  sv: number;
}

export const SESSION_COOKIE = 'admin_session';
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

function getSecret(): string | null {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret === 'change-me-in-env' || secret.length < 32) {
    console.error('[auth] AUTH_SECRET must be set to a random string of at least 32 characters.');
    return null;
  }
  return secret;
}

export function createSession(email: string, role: UserRole, sv = 0): string {
  const secret = getSecret();
  if (!secret) throw new Error('AUTH_SECRET is not configured');
  return jwt.sign({ role, email, sv } satisfies SessionPayload, secret, {
    algorithm: 'HS256',
    expiresIn: SESSION_MAX_AGE_SECONDS,
  });
}

export function verifySession(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const secret = getSecret();
  if (!secret) return null;
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] }) as Partial<SessionPayload>;
    if ((decoded.role === 'admin' || decoded.role === 'regular') && typeof decoded.email === 'string') {
      return { role: decoded.role, email: decoded.email, sv: typeof decoded.sv === 'number' ? decoded.sv : 0 };
    }
    return null;
  } catch {
    return null; // expired or tampered token
  }
}

export function sessionCookieOptions(maxAge: number = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge,
  };
}
