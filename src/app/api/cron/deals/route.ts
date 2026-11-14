import { timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { runAndRecordSync } from '@/lib/amazon/runSync';

/**
 * Daily deal sync. Vercel Cron calls this with `Authorization: Bearer $CRON_SECRET`
 * (schedule in vercel.json). Any other scheduler can call it the same way.
 */
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get('authorization') ?? '';
  if (!secret || secret.length < 16) return false;
  const provided = Buffer.from(header);
  const expected = Buffer.from(`Bearer ${secret}`);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  // Leave a margin before the platform timeout so results are saved.
  const report = await runAndRecordSync('cron', { deadline: Date.now() + (maxDuration - 45) * 1000 });
  revalidatePath('/', 'layout');
  return NextResponse.json(report, { status: report.ok ? 200 : 502 });
}
