import { NextResponse } from 'next/server';
import { requireAdmin, getCurrentUser } from '@/lib/auth/guards';

export async function GET() {
  try {
    // Get current user information
    const user = await getCurrentUser();
    
    if (!user.isAuthenticated) {
      return NextResponse.json({ 
        isAuthenticated: false, 
        isAdmin: false 
      });
    }

    // Check if user is admin specifically
    const admin = await requireAdmin();
    
    return NextResponse.json({ 
      isAuthenticated: true,
      isAdmin: admin.ok,
      role: user.role,
      email: user.email
    });
  } catch (error) {
    console.error('Session API error:', error);
    return NextResponse.json({ 
      isAuthenticated: false, 
      isAdmin: false 
    });
  }
}


