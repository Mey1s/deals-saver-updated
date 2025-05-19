import { NextRequest, NextResponse } from 'next/server';
import logger from "@/lib/logger";
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const searchParams = request.nextUrl.searchParams;
    const searchTerm = searchParams.get('q');
    
    if (!searchTerm || searchTerm.length < 2) {
      return NextResponse.json({ suggestions: [] });
    }
    
    // Log the search term for debugging
    logger.debug('Autocomplete search term:', searchTerm);
    
    // Escape any special regex characters in the search term
    const escapedSearchTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    // Using correct field names based on the schema (title instead of name)
    const suggestions = await ProductModel.find({
      $or: [
        // Exact match with case insensitivity (highest priority)
        { title: new RegExp(`^${escapedSearchTerm}$`, 'i') },
        // Starts with the search term
        { title: new RegExp(`^${escapedSearchTerm}`, 'i') },
        // Contains the exact term
        { title: new RegExp(`${escapedSearchTerm}`, 'i') },
        // Match anywhere in the title (most flexible)
        { title: new RegExp(`.*${escapedSearchTerm}.*`, 'i') },
        // Match in description
        { description: new RegExp(`${escapedSearchTerm}`, 'i') },
        // Match in ASIN (product ID) - exact match for codes
        { asin: new RegExp(`^${escapedSearchTerm}$`, 'i') },
        // Contains in ASIN
        { asin: new RegExp(`${escapedSearchTerm}`, 'i') }
      ]
    })
    .select('title description asin imageUrls videoUrls price discount')
    .limit(5)
    .lean();
    
    // Log the found suggestions for debugging
    logger.debug(`Found ${suggestions.length} suggestions for "${searchTerm}"`);
    if (suggestions.length > 0) {
      logger.debug('First suggestion:', suggestions[0].title);
    }
    
    // Transform to match the expected format in the frontend
    const formattedSuggestions = suggestions.map(item => ({
      _id: item._id,
      name: item.title,             // Map title to name for frontend
      description: item.description,
      asin: item.asin,
      image: item.imageUrls && item.imageUrls.length > 0 ? item.imageUrls[0] : null, // Use first image
      video: item.videoUrls && item.videoUrls.length > 0 ? item.videoUrls[0] : null, // Use first video
      price: item.price,
      discount: item.discount
    }));
    
    return NextResponse.json({ suggestions: formattedSuggestions });
  } catch (error) {
    logger.error('Error fetching autocomplete suggestions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch suggestions', suggestions: [] },
      { status: 500 }
    );
  }
} 