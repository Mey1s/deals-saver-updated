/**
 * Guard for every /api/admin/* route handler.
 *
 *   export const POST = adminRoute(async ({ admin, body }) => { ... });
 *
 * Each request is checked for, in order:
 *  1. CSRF: state-changing methods must come from this origin (Sec-Fetch-Site /
 *     Origin) and carry a JSON body type, which cross-site HTML forms cannot send.
 *  2. Authentication: a valid session whose account is still an admin and whose
 *     session version has not been revoked (see requireAdmin).
 *  3. Rate limit per admin account.
 * Responses are never cached, and unexpected errors are logged without leaking details.
 */
import { NextResponse, type NextRequest } from 'next/server';
import connectDB from '@/lib/db/connect';
import UserModel from '@/lib/db/models/user';
import { requireAdmin } from '@/lib/auth/guards';
import { clientIp, isRateLimited } from '@/lib/rateLimit';
import { audit } from './audit';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export const NO_STORE = { 'Cache-Control': 'no-store, private', 'X-Robots-Tag': 'noindex' };
const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const MAX_BODY_BYTES = 256 * 1024;

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: NO_STORE });
}

/** True only when the browser says the request came from this site. */
export function isSameOrigin(request: NextRequest): boolean {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite) return fetchSite === 'same-origin';
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

export interface AdminContext<P> {
  request: NextRequest;
  admin: { email: string; id: string; name: string };
  ip: string;
  params: P;
  /** Parsed JSON body (empty object for GET or an empty body). */
  body: Record<string, unknown>;
}

export function adminRoute<P = Record<string, string>>(
  handler: (ctx: AdminContext<P>) => Promise<Response>,
  opts: { limit?: number } = {}
) {
  return async (request: NextRequest, context: { params: Promise<P> }): Promise<Response> => {
    const mutating = MUTATING.has(request.method);
    if (mutating) {
      if (!isSameOrigin(request)) return json({ message: 'Invalid request origin' }, 403);
      if (!request.headers.get('content-type')?.startsWith('application/json')) {
        return json({ message: 'Expected application/json' }, 415);
      }
    }

    const admin = await requireAdmin();
    if (!admin.ok) return json({ message: 'Unauthorized' }, 401);

    if (isRateLimited(`admin:${admin.email}:${mutating ? 'w' : 'r'}`, opts.limit ?? (mutating ? 60 : 120), 60_000)) {
      return json({ message: 'Too many requests. Slow down for a minute.' }, 429);
    }

    let body: Record<string, unknown> = {};
    if (mutating) {
      const text = await request.text();
      if (text.length > MAX_BODY_BYTES) return json({ message: 'Request body too large' }, 413);
      if (text) {
        try {
          const parsed: unknown = JSON.parse(text);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
          body = parsed as Record<string, unknown>;
        } catch {
          return json({ message: 'Invalid JSON payload' }, 400);
        }
      }
    }

    try {
      const response = await handler({
        request,
        admin: { email: admin.email, id: admin.id, name: admin.name },
        ip: clientIp(request),
        params: await context.params,
        body,
      });
      for (const [key, value] of Object.entries(NO_STORE)) response.headers.set(key, value);
      return response;
    } catch (error) {
      if (error instanceof HttpError) return json({ message: error.message }, error.status);
      console.error(`[admin] ${request.method} ${request.nextUrl.pathname} failed:`, error instanceof Error ? error.message : error);
      return json({ message: 'Something went wrong. Check the server logs.' }, 500);
    }
  };
}

/**
 * Re-authentication ("sudo") for high-impact actions: the admin must type their
 * password again, so a stolen session cookie alone cannot add admins, wipe data
 * or lock the owner out. Rate limited separately from login.
 */
export async function confirmPassword(ctx: Pick<AdminContext<unknown>, 'admin' | 'ip' | 'body'>): Promise<void> {
  const password = typeof ctx.body.password === 'string' ? ctx.body.password : '';
  if (!password) throw new HttpError(403, 'Confirm this action with your password');
  if (password.length > 200 || isRateLimited(`sudo:${ctx.admin.email}`, 5, 15 * 60_000)) {
    throw new HttpError(429, 'Too many password attempts. Try again in 15 minutes.');
  }
  await connectDB();
  const user = await UserModel.findById(ctx.admin.id).select('+passwordHash');
  if (!user || !(await user.comparePassword(password))) {
    await audit({ actor: ctx.admin.email, action: 'auth.sudo_failed', ip: ctx.ip });
    throw new HttpError(403, 'Incorrect password');
  }
}

export function stringField(body: Record<string, unknown>, key: string, max = 300): string {
  const value = body[key];
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
