import crypto from 'crypto';
import axios from 'axios';
import { nanoid } from 'nanoid';
import dotenv from 'dotenv';
import connectDB from '../lib/db/connect';
import ProductModel from '../lib/db/models/product';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Constants
const AWS_ID = process.env.AWS_ACCESS_KEY_ID;
const AWS_SECRET = process.env.AWS_SECRET_ACCESS_KEY;
const AWS_REGION = 'us-east-1';
const AWS_HOST = 'webservices.amazon.com';
const ASSOCIATE_TAG = process.env.AMAZON_ASSOCIATE_TAG;
const SERVICE = 'ProductAdvertisingAPI';
const MIN_DISCOUNT_PERCENTAGE = 10;
const RETRY_DELAY = 1000; // 1 second delay between retries

// Check if credentials are present
if (!AWS_ID || !AWS_SECRET || !ASSOCIATE_TAG) {
  console.log('\x1b[33m%s\x1b[0m', '⚠️  Amazon API Credentials Not Found');
  console.log('\x1b[36m%s\x1b[0m', 'To use the Product Advertising API, you need to set the following environment variables:');
  console.log('   - AWS_ID');
  console.log('   - AWS_SECRET');
  console.log('   - ASSOCIATE_TAG');
  console.log('\n\x1b[36m%s\x1b[0m', 'Alternative: Use SiteStripe');
  console.log('If you don\'t have the required qualifications for the Product Advertising API');
  console.log('(3 qualified sales in 180 days), you can use Amazon SiteStripe instead:');
  console.log('\n1. Navigate to /admin/add-product in your browser');
  console.log('2. Follow the instructions to add products manually using SiteStripe links');
  console.log('\nThis is a more user-friendly approach recommended for new Amazon Associates accounts.');
  process.exit(1);
}

// Amazon Product Interface
interface AmazonProduct {
  ASIN: string;
  DetailPageURL: string;
  ItemInfo: {
    Title: { DisplayValue: string };
    ByLineInfo?: { Brand: { DisplayValue: string } };
    ProductInfo?: { 
      IsAdultProduct?: { DisplayValue: boolean };
    };
    Features?: { DisplayValues: string[] };
    ContentInfo?: { 
      Languages?: { DisplayValues: { DisplayValue: string }[] };
    };
    Classifications?: {
      Binding?: { DisplayValue: string };
    };
  };
  Images: {
    Primary: { Large: { URL: string } };
    Variants?: { Large: { URL: string } }[];
  };
  Offers?: {
    Listings?: Array<{
      Price: {
        Amount: number;
        Currency: string;
        SaveAmount?: { Amount: number; Currency: string };
        PricePerUnit?: string;
      };
      SavingBasis?: { Amount: number; Currency: string };
      ViolatesMAP?: boolean;
    }>;
  };
}

/**
 * Calculate discount percentage
 */
function calculateDiscountPercentage(currentPrice: number, originalPrice: number): number {
  if (!originalPrice || originalPrice <= 0 || originalPrice <= currentPrice) return 0;
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
}

/**
 * Generate Amazon Product Advertising API request signature
 */
function generateSignature(dateTime: string, payload: Record<string, any>): string {
  const canonicalRequest = [
    'POST',
    '/paapi5/searchitems',
    '',
    'content-encoding:amz-1.0',
    'content-type:application/json; charset=utf-8',
    `host:${AWS_HOST}`,
    `x-amz-date:${dateTime}`,
    'x-amz-target:com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems',
    '',
    'content-encoding;content-type;host;x-amz-date;x-amz-target',
    crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex')
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    dateTime,
    `${dateTime.substring(0, 8)}/${AWS_REGION}/${SERVICE}/aws4_request`,
    crypto.createHash('sha256').update(canonicalRequest).digest('hex')
  ].join('\n');

  const dateKey = crypto.createHmac('sha256', `AWS4${AWS_SECRET}`).update(dateTime.substring(0, 8)).digest();
  const regionKey = crypto.createHmac('sha256', dateKey).update(AWS_REGION).digest();
  const serviceKey = crypto.createHmac('sha256', regionKey).update(SERVICE).digest();
  const signingKey = crypto.createHmac('sha256', serviceKey).update('aws4_request').digest();
  
  const signature = crypto.createHmac('sha256', signingKey).update(stringToSign).digest('hex');
  return signature;
}

/**
 * Sanitize product data before saving to database
 */
function sanitizeProductData(product: AmazonProduct): {
  asin: string;
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  discount: number;
  category: string;
  imageUrls: string[];
  videoUrls: string[];
  affiliateLink: string;
} | null {
  try {
    // Required fields check
    if (!product.ASIN || !product.ItemInfo?.Title?.DisplayValue || !product.DetailPageURL) {
      console.warn(`Skipping product due to missing required fields: ${product.ASIN || 'unknown ASIN'}`);
      return null;
    }

    const asin = product.ASIN;
    const title = product.ItemInfo.Title.DisplayValue.trim();
    
    // Sanitize description
    let description = 'No description available';
    if (product.ItemInfo.Features?.DisplayValues) {
      description = product.ItemInfo.Features.DisplayValues
        .filter(feature => feature && typeof feature === 'string')
        .join('. ');
    }
    
    // Price information
    const currentPrice = product.Offers?.Listings?.[0]?.Price?.Amount || 0;
    const originalPrice = product.Offers?.Listings?.[0]?.SavingBasis?.Amount || currentPrice;
    
    // Category information
    let category = 'Electronics'; // Default category
    if (product.ItemInfo.Classifications?.Binding?.DisplayValue) {
      category = product.ItemInfo.Classifications.Binding.DisplayValue;
    }
    
    // Images array
    const imageUrls: string[] = [];
    if (product.Images?.Primary?.Large?.URL) {
      imageUrls.push(product.Images.Primary.Large.URL);
    }
    
    if (product.Images?.Variants) {
      product.Images.Variants.forEach(variant => {
        if (variant?.Large?.URL) {
          imageUrls.push(variant.Large.URL);
        }
      });
    }
    
    // If no images, skip this product
    if (imageUrls.length === 0) {
      console.warn(`Skipping product ${asin} due to missing images`);
      return null;
    }
    
    // Videos array - empty by default as Amazon API doesn't directly provide video URLs
    const videoUrls: string[] = [];
    
    const discount = calculateDiscountPercentage(currentPrice, originalPrice);
    
    // Safety check for valid data
    if (title.length === 0 || currentPrice < 0 || originalPrice < 0) {
      console.warn(`Skipping product ${asin} due to invalid data`);
      return null;
    }
    
    return {
      asin,
      title,
      description,
      price: currentPrice,
      originalPrice,
      discount,
      category,
      imageUrls,
      videoUrls,
      affiliateLink: product.DetailPageURL,
    };
  } catch (error) {
    console.error('Error sanitizing product data:', error);
    return null;
  }
}

/**
 * Fetch Amazon product data using the Product Advertising API
 */
async function fetchAmazonProducts(): Promise<void> {
  if (!AWS_ID || !AWS_SECRET || !ASSOCIATE_TAG) {
    console.error('Missing required environment variables (AWS_ID, AWS_SECRET, ASSOCIATE_TAG)');
    return;
  }

  try {
    // Connect to the database
    await connectDB();
    console.log('Connected to MongoDB');

    // Create request payload
    const payload = {
      "PartnerTag": ASSOCIATE_TAG,
      "PartnerType": "Associates",
      "ItemCount": 10,
      "Keywords": "electronics deals",
      "Resources": [
        "Images.Primary.Large",
        "Images.Variants.Large",
        "ItemInfo.Title",
        "ItemInfo.Features",
        "ItemInfo.ByLineInfo",
        "ItemInfo.Classifications",
        "Offers.Listings.Price",
        "Offers.Listings.SavingBasis"
      ],
      "SearchIndex": "Electronics",
      "MinSavingPercent": MIN_DISCOUNT_PERCENTAGE
    };

    // Generate timestamp and date for request headers
    const date = new Date();
    const dateTime = date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const requestDate = dateTime.substring(0, 8);

    // Generate signature
    const signature = generateSignature(dateTime, payload);

    // Set request headers
    const headers = {
      'content-encoding': 'amz-1.0',
      'content-type': 'application/json; charset=utf-8',
      'host': AWS_HOST,
      'x-amz-date': dateTime,
      'x-amz-target': 'com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems',
      'Authorization': `AWS4-HMAC-SHA256 Credential=${AWS_ID}/${requestDate}/${AWS_REGION}/${SERVICE}/aws4_request, SignedHeaders=content-encoding;content-type;host;x-amz-date;x-amz-target, Signature=${signature}`
    };

    // Make request to Amazon Product Advertising API
    const response = await axios.post(
      `https://${AWS_HOST}/paapi5/searchitems`,
      payload,
      { headers }
    );

    if (!response.data || !response.data.SearchResult || !response.data.SearchResult.Items) {
      console.log('No items found or unexpected response format');
      return;
    }

    const products = response.data.SearchResult.Items;
    console.log(`Found ${products.length} products`);

    // Process each product
    let savedCount = 0;
    for (const product of products) {
      try {
        // Check if product already exists
        const existingProduct = await ProductModel.findOne({ asin: product.ASIN });
        if (existingProduct) {
          console.log(`Product ${product.ASIN} already exists, skipping`);
          continue;
        }

        // Sanitize product data
        const sanitizedProduct = sanitizeProductData(product);
        if (!sanitizedProduct) {
          console.log(`Skipping product ${product.ASIN} due to invalid data`);
          continue;
        }

        // Generate affiliate link with tag
        const baseUrl = sanitizedProduct.affiliateLink.split('?')[0];
        const queryParams = new URLSearchParams(sanitizedProduct.affiliateLink.split('?')[1] || '');
        queryParams.set('tag', ASSOCIATE_TAG || '');
        sanitizedProduct.affiliateLink = `${baseUrl}?${queryParams.toString()}`;

        // Save product to database
        await ProductModel.create({
          ...sanitizedProduct
        });
        
        savedCount++;
        console.log(`Saved product: ${sanitizedProduct.title}`);
      } catch (error) {
        console.error(`Error processing product ${product.ASIN}:`, error);
      }
    }

    console.log(`Successfully saved ${savedCount} new products`);
  } catch (error) {
    console.error('Error fetching Amazon products:', error);
  }
}

// Run the function
fetchAmazonProducts()
  .then(() => {
    console.log('Finished fetching Amazon products');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  }); 