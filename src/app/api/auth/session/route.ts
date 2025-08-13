import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/guards';

export async function GET() {
  const admin = await requireAdmin();
  return NextResponse.json({ isAdmin: admin.ok });
}


