import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import UserModel from '@/lib/db/models/user';

// Simple setup endpoint to create initial admin user
// This should be used carefully and disabled in production
export async function POST(request: NextRequest) {
  try {
    // Only allow in development or with special setup key
    const setupKey = process.env.ADMIN_SETUP_KEY;
    const body = await request.json();
    
    if (process.env.NODE_ENV === 'production' && (!setupKey || body.setupKey !== setupKey)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { email, password, name } = body;

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Email, password, and name are required' }, { status: 400 });
    }

    // Check if admin user already exists
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      // Update existing user to admin
      existingUser.role = 'admin';
      await existingUser.save();
      return NextResponse.json({ 
        message: 'User updated to admin', 
        email: existingUser.email,
        role: existingUser.role 
      });
    }

    // Create new admin user
    const passwordHash = await UserModel.hashPassword(password);
    const user = new UserModel({
      email: email.toLowerCase().trim(),
      name: name.trim(),
      role: 'admin',
      passwordHash,
    });

    await user.save();

    return NextResponse.json({ 
      message: 'Admin user created successfully', 
      email: user.email,
      role: user.role 
    });

  } catch (error) {
    console.error('Admin setup error:', error);
    return NextResponse.json({ error: 'Failed to setup admin user' }, { status: 500 });
  }
}

// Get admin users info
export async function GET() {
  try {
    await connectDB();
    
    const adminUsers = await UserModel.find({ role: 'admin' }).select('email name role createdAt');
    
    return NextResponse.json({ 
      adminUsers,
      count: adminUsers.length 
    });

  } catch (error) {
    console.error('Admin check error:', error);
    return NextResponse.json({ error: 'Failed to check admin users' }, { status: 500 });
  }
}
