import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import NewsletterModel from '@/lib/db/models/newsletter';
import { isRateLimited, clientIp } from '@/lib/rateLimit';

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const NO_STORE = { 'Cache-Control': 'no-store, private' };

function reply(status: number, success: boolean, message: string) {
  return NextResponse.json({ success, message }, { status, headers: NO_STORE });
}

/** Reject cross-site form posts: the Origin header, when present, must match this host exactly. */
function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (isRateLimited(`newsletter:${clientIp(request)}`, 5, 60 * 60 * 1000)) {
    return reply(429, false, 'Too many requests. Please try again later.');
  }
  if (!isSameOrigin(request)) {
    return reply(403, false, 'Invalid request origin');
  }

  const data = (await request.json().catch(() => null)) as { email?: unknown; hasConfirmedTerms?: unknown } | null;
  const email = typeof data?.email === 'string' ? data.email.trim().toLowerCase() : '';

  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return reply(400, false, 'Please provide a valid email address');
  }
  if (data?.hasConfirmedTerms !== true) {
    return reply(400, false, 'You must confirm the terms and conditions');
  }

  try {
    await connectDB();
    if (await NewsletterModel.exists({ email })) {
      return reply(409, false, 'You are already subscribed to our newsletter');
    }
    await NewsletterModel.create({ email, hasConfirmedTerms: true });
    return reply(201, true, 'Thank you for subscribing to our newsletter');
  } catch (error) {
    console.error('[newsletter] subscribe failed:', error instanceof Error ? error.message : error);
    return reply(500, false, 'Failed to subscribe. Please try again later.');
  }
}
