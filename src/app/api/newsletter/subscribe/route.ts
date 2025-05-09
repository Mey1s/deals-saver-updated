import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import NewsletterModel from '@/lib/db/models/newsletter';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const data = await request.json();
    
    // Validate required fields
    if (!data.email) {
      return NextResponse.json(
        { success: false, message: 'Email is required' },
        { status: 400 }
      );
    }
    
    if (!data.hasConfirmedTerms) {
      return NextResponse.json(
        { success: false, message: 'You must confirm the terms and conditions' },
        { status: 400 }
      );
    }
    
    // Check if email already exists
    const existingSubscriber = await NewsletterModel.findOne({ email: data.email });
    if (existingSubscriber) {
      return NextResponse.json(
        { success: false, message: 'You are already subscribed to our newsletter' },
        { status: 409 }
      );
    }
    
    // Create new subscriber
    const newSubscriber = await NewsletterModel.create({
      email: data.email,
      hasConfirmedTerms: data.hasConfirmedTerms,
    });
    
    return NextResponse.json(
      { 
        success: true, 
        message: 'Thank you for subscribing to our newsletter',
        subscriber: {
          email: newSubscriber.email,
          createdAt: newSubscriber.createdAt,
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to subscribe to newsletter',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 