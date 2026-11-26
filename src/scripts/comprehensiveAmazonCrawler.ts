import puppeteer from 'puppeteer-extra';
import type { Browser, Page } from 'puppeteer';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import connectDB from '../lib/db/connect';
import ProductModel from '../lib/db/models/product';
import { detectCategory } from '../lib/utils/categoryDetection';

// Load environment variables
dotenv.config({ path: '.env' });

// Enable stealth plugin to reduce anti-bot detections
puppeteer.use(StealthPlugin());

// Configuration
const MIN_DISCOUNT_PERCENTAGE = Number(process.env.MIN_DISCOUNT_PERCENTAGE || 0);
const DELAY_BETWEEN_REQUESTS = 2000; // 2 seconds between requests
const DELAY_BETWEEN_PRODUCTS = 1000; // 1 second between product pages
const USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const MAX_PAGES_PER_URL = Number(process.env.MAX_PAGES || 100);

const DESKTOP_USER_AGENTS: string[] = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0'
];

const MOBILE_USER_AGENTS: string[] = [
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
];

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Affiliate configuration
const AFFILIATE_TAG = process.env.AMAZON_PARTNER_TAG || process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG || 'mey1411-20';
const AFFILIATE_CONTENT_ID = 'amzn1.sym.e14aac81-20a9-4111-bba6-d7258f45abf5';
const AFFILIATE_PF_RD_P = 'e14aac81-20a9-4111-bba6-d7258f45abf5';

// Amazon deals URLs
const AMAZON_DEALS_URLS = [
  'https://www.amazon.com/gp/goldbox?ref_=nav_cs_gb',
  'https://www.amazon.com/outlet/?_encoding=UTF8&ref_=sv_subnav_goldbox_3',
  'https://www.amazon.com/deals',
  'https://www.amazon.com/s?k=deal&i=electronics&bbn=16225009011&rh=n%3A16225009011%2Cn%3A13896617011&dc&qid=1698765432&rnid=16225009011&ref=sr_pg_1',
  'https://www.amazon.com/s?k=discount&i=electronics&bbn=16225009011&rh=n%3A16225009011%2Cn%3A13896617011&dc&qid=1698765432&rnid=16225009011&ref=sr_pg_1',
  'https://www.amazon.com/s?k=sale&i=electronics&bbn=16225009011&rh=n%3A16225009011%2Cn%3A13896617011&dc&qid=1698765432&rnid=16225009011&ref=sr_pg_1',
  'https://www.amazon.com/s?k=deal&i=home-garden&bbn=16225009011&rh=n%3A16225009011%2Cn%3A1063498&dc&qid=1698765432&rnid=16225009011&ref=sr_pg_1',
  'https://www.amazon.com/s?k=discount&i=home-garden&bbn=16225009011&rh=n%3A16225009011%2Cn%3A1063498&dc&qid=1698765432&rnid=16225009011&ref=sr_pg_1',
  'https://www.amazon.com/s?k=deal&i=sports-and-outdoors&bbn=16225009011&rh=n%3A16225009011%2Cn%3A3375251&dc&qid=1698765432&rnid=16225009011&ref=sr_pg_1',
  'https://www.amazon.com/s?k=discount&i=sports-and-outdoors&bbn=16225009011&rh=n%3A16225009011%2Cn%3A3375251&dc&qid=1698765432&rnid=16225009011&ref=sr_pg_1'
];

interface ProcessingStats {
  totalFetched: number;
  totalSaved: number;
  totalSkipped: number;
  errors: number;
  duplicates: number;
  pagesProcessed: number;
  productsEnhanced: number;
}

type SkipReason = 'invalidTitle' | 'invalidFields' | 'lowDiscount';

interface ScrapedProduct {
  title: string;
  price: number;
  originalPrice: number;
  discount: number;
  imageUrl: string;
  productUrl: string;
  category: string;
  asin?: string;
}

interface EnhancedProduct extends ScrapedProduct {
  description: string;
  features: string[];
  specifications: { [key: string]: string };
  imageUrls: string[];
  videoUrls: string[];
}

/**
 * Enhanced logging with more detailed information
 */
function log(level: 'info' | 'success' | 'warning' | 'error', message: string): void {
  const timestamp = new Date().toISOString();
  const colors = {
    info: '\x1b[36m',    // Cyan
    success: '\x1b[32m', // Green
    warning: '\x1b[33m', // Yellow
    error: '\x1b[31m'    // Red
  };
  const reset = '\x1b[0m';
  // Sample warning/info logs to reduce noise
  if (level === 'warning' && Math.random() > 0.7) return;
  if (level === 'info' && Math.random() > 0.9) return;
  console.log(`${colors[level]}[COMPREHENSIVE_CRAWLER ${timestamp}] ${level.toUpperCase()}: ${message}${reset}`);
}

// Track anti-bot warnings per ASIN to avoid spam
const antiBotWarningAsins = new Set<string>();

function shouldLogAntiBotWarning(asin?: string): boolean {
  if (!asin) return Math.random() < 0.1; // 10% sample when asin unknown
  if (!antiBotWarningAsins.has(asin)) {
    antiBotWarningAsins.add(asin);
    return true; // First time per ASIN
  }
  // Subsequent occurrences: sample at 5%
  return Math.random() < 0.05;
}

/**
 * Generate Amazon affiliate link with proper parameters
 */
function generateAffiliateLink(asin: string, originalUrl?: string): string {
  const baseUrl = 'https://www.amazon.com';
  const productPath = `/dp/${asin}`;
  
  // Generate random parameters for tracking
  const pd_rd_w = Math.random().toString(36).substring(2, 8);
  const pf_rd_r = Math.random().toString(36).substring(2, 8).toUpperCase();
  const pd_rd_wg = Math.random().toString(36).substring(2, 8);
  const pd_rd_r_random = Math.random().toString(36).substring(2, 8);
  
  const affiliateParams = new URLSearchParams({
    'pd_rd_w': pd_rd_w,
    'content-id': AFFILIATE_CONTENT_ID,
    'pf_rd_p': AFFILIATE_PF_RD_P,
    'pf_rd_r': pf_rd_r,
    'pd_rd_wg': pd_rd_wg,
    'pd_rd_r': pd_rd_r_random,
    'pd_rd_i': asin,
    'outlet': '1',
    'psc': '1',
    'linkCode': 'll1',
    'tag': AFFILIATE_TAG,
    'language': 'en_US',
    'ref_': 'as_li_ss_tl'
  });
  
  return `${baseUrl}${productPath}?${affiliateParams.toString()}`;
}

/**
 * Extract ASIN from Amazon URL
 */
function extractASIN(url: string): string | null {
  const asinMatch = url.match(/\/dp\/([A-Z0-9]{10})/);
  return asinMatch ? asinMatch[1] : null;
}

/**
 * Parse price from string
 */
function parsePrice(priceText: string): number {
  if (!priceText) return 0;
  const priceMatch = priceText.replace(/[^\d.]/g, '');
  return parseFloat(priceMatch) || 0;
}

/**
 * Extract discount percentage from text
 */
function extractDiscountPercentage(text: string): number {
  if (!text) return 0;
  const discountMatch = text.match(/(\d+)%/);
  return discountMatch ? parseInt(discountMatch[1]) : 0;
}

/**
 * Clean product title
 */
function cleanProductTitle(title: string): string {
  if (!title) return '';
  
  return title
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(/[^\w\s\-.,&()]/g, '') // Remove special characters except common ones
    .trim();
}

/**
 * Clean up debug screenshots
 */
function cleanupDebugScreenshots(): void {
  try {
    const currentDir = process.cwd();
    const files = fs.readdirSync(currentDir);
    
    // Find all debug screenshot files
    const debugFiles = files.filter(file => 
      file.startsWith('debug_page_') && file.endsWith('.png')
    );
    
    // Delete each debug file
    debugFiles.forEach(file => {
      const filePath = path.join(currentDir, file);
      fs.unlinkSync(filePath);
      log('info', `Cleaned up debug screenshot: ${file}`);
    });
    
    if (debugFiles.length > 0) {
      log('success', `Cleaned up ${debugFiles.length} debug screenshots`);
    }
  } catch (error: any) {
    log('warning', `Failed to cleanup debug screenshots: ${error.message}`);
  }
}

/**
 * Extract full product title from product page
 */
async function extractProductTitle(page: Page): Promise<string> {
  try {
    const title = await page.evaluate(() => {
      // Debug: Log page info
      console.log('Page URL:', window.location.href);
      console.log('Page title:', document.title);
      console.log('Product title elements found:', document.querySelectorAll('#productTitle, h1, .a-size-large').length);
      
      // Comprehensive title selectors
      const titleSelectors = [
        '#productTitle',
        'h1[data-automation-id="product-title"]',
        '.a-size-large.product-title-word-break',
        'h1',
        '.a-size-large.a-spacing-none.a-color-base.a-text-bold',
        '.a-size-large.a-spacing-none.a-color-base',
        '.a-size-large.a-spacing-none',
        '.a-size-large',
        '[data-automation-id="product-title"]',
        '[data-automation-id="title"]',
        '.a-size-base-plus.a-color-base.a-text-normal',
        '.a-size-base-plus',
        '.a-text-bold',
        '.a-link-normal.a-text-normal',
        // Fallback selectors
        'h1, h2, h3',
        '.a-size-large, .a-size-base-plus, .a-size-base',
        '[class*="title"]',
        '[class*="product-title"]',
        // Additional selectors for different layouts
        '.a-section h1',
        '.a-section h2',
        '.a-section h3',
        '.a-section .a-size-large',
        '.a-section .a-size-base-plus',
        '.a-section .a-text-bold'
      ];
      
      for (const selector of titleSelectors) {
        try {
          const titleEl = document.querySelector(selector);
          if (titleEl?.textContent?.trim()) {
            const title = titleEl.textContent.trim();
            // More lenient validation that it looks like a product title
            if (title.length > 3 && 
                title.length < 1000 && 
                !title.includes('Amazon.com') && 
                !title.includes('Error') && 
                !title.includes('404') &&
                !title.includes('Page Not Found') &&
                !title.includes('Sign In') &&
                !title.includes('Account') &&
                !title.includes('Cart')) {
              return title;
            }
          }
        } catch (e) {
          // Skip invalid selectors
          continue;
        }
      }
      
      // Try meta tags as fallback
      const metaTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') ||
                       document.querySelector('meta[name="title"]')?.getAttribute('content') ||
                       document.querySelector('title')?.textContent;
      
      if (metaTitle && metaTitle.length > 3 && !metaTitle.includes('Amazon.com')) {
        return metaTitle.trim();
      }
      
      // Additional fallback strategies
      // Try any text that looks like a product title
      const allTextElements = document.querySelectorAll('h1, h2, h3, .a-size-large, .a-size-base-plus, .a-text-bold, .a-link-normal');
      for (const el of allTextElements) {
        const text = el.textContent?.trim();
        if (text && text.length > 3 && text.length < 200 && 
            !text.includes('Amazon.com') && !text.includes('Error') && !text.includes('404') &&
            !text.includes('Sign In') && !text.includes('Account') && !text.includes('Cart')) {
          return text;
        }
      }
      
      // Try breadcrumb or navigation text
      const breadcrumbText = document.querySelector('.a-breadcrumb, .a-subheader, .a-section')?.textContent?.trim();
      if (breadcrumbText && breadcrumbText.length > 3 && breadcrumbText.length < 300) {
        return breadcrumbText;
      }
      
      return '';
    });
    
    // Check if we're on a valid product page
    const isValidProductPage = await page.evaluate(() => {
      const url = window.location.href;
      const isProductPage = url.includes('/dp/') || url.includes('/gp/product/');
      const hasProductTitle = document.querySelector('#productTitle, h1[data-automation-id="product-title"]');
      return isProductPage && hasProductTitle;
    });
    
    if (!isValidProductPage) {
      // Only log this occasionally to avoid spam
      if (Math.random() < 0.1) { // 10% chance to log
        log('info', 'Skipping title extraction - not on a valid product page');
      }
      return '';
    }
    
    if (title && title.length > 3) {
      // Additional validation to ensure it's a real product title
      const isRealProductTitle = !title.includes('Continue shopping') && 
                                !title.includes('Sign In') && 
                                !title.includes('Account') && 
                                !title.includes('Cart') &&
                                title.length > 5;
      
      if (isRealProductTitle) {
        log('success', `Extracted title: ${title.substring(0, 100)}...`);
        return title;
      } else {
        log('warning', `Extracted invalid title: ${title.substring(0, 50)}...`);
        return '';
      }
          } else {
        // Only log this occasionally to avoid spam
        if (Math.random() < 0.2) { // 20% chance to log
          log('info', 'Could not extract valid title from product page');
        }
        return '';
      }
    
  } catch (error: any) {
    log('warning', `Failed to extract title: ${error.message}`);
    return '';
  }
}

/**
 * Extract high-resolution images from product page
 */
async function extractHighResImages(page: Page): Promise<string[]> {
  try {
    const imageUrls = await page.evaluate(() => {
      const images: string[] = [];
      
      // Strategy 1: Get all product images from the main image gallery
      const mainImageSelectors = [
        '#imageBlock img',
        '#altImages img',
        '.imageThumb img',
        '.a-dynamic-image',
        '[data-old-hires]',
        '[data-a-hires]',
        '.a-image-stack img',
        '.a-image-stack-vertical img'
      ];
      
      mainImageSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach((el: Element) => {
          const img = el as HTMLImageElement;
          if (img.src && img.src.includes('images-na.ssl-images-amazon.com')) {
            // Convert to high-resolution version
            let highResUrl = img.src
              .replace(/\._SS\d+_/, '._SL2000_')
              .replace(/\._SY\d+_/, '._SL2000_')
              .replace(/\._SX\d+_/, '._SL2000_')
              .replace(/\._SR\d+,\d+_/, '._SL2000_')
              .replace(/\._SR\d+,\d+,\d+,\d+_/, '._SL2000_')
              .replace(/\._AC_/, '._SL2000_AC_')
              .replace(/\._UX\d+_/, '._SL2000_')
              .replace(/\._UY\d+_/, '._SL2000_');
            
            if (!images.includes(highResUrl)) {
              images.push(highResUrl);
            }
          }
        });
      });
      
      // Strategy 2: Get images from data attributes
      const dataImageElements = document.querySelectorAll('[data-old-hires], [data-a-hires], [data-a-dynamic-image]');
      dataImageElements.forEach(el => {
        const oldHires = el.getAttribute('data-old-hires');
        const aHires = el.getAttribute('data-a-hires');
        const dynamicImage = el.getAttribute('data-a-dynamic-image');
        
        if (oldHires && !images.includes(oldHires)) {
          images.push(oldHires);
        }
        
        if (aHires && !images.includes(aHires)) {
          images.push(aHires);
        }
        
        if (dynamicImage && dynamicImage.startsWith('{')) {
          try {
            const dynamicData = JSON.parse(dynamicImage);
            Object.keys(dynamicData).forEach(url => {
              if (!images.includes(url)) {
                images.push(url);
              }
            });
          } catch (e) {
            // Skip invalid JSON
          }
        }
      });
      
      // Strategy 3: Get images from thumbnails
      const thumbnailSelectors = [
        '.a-thumbnail img',
        '.a-button-thumbnail img',
        '.a-image-stack-vertical img',
        '.a-image-stack img'
      ];
      
      thumbnailSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach((el: Element) => {
          const img = el as HTMLImageElement;
          if (img.src && img.src.includes('images-na.ssl-images-amazon.com')) {
            let highResUrl = img.src
              .replace(/\._SS\d+_/, '._SL2000_')
              .replace(/\._SY\d+_/, '._SL2000_')
              .replace(/\._SX\d+_/, '._SL2000_')
              .replace(/\._SR\d+,\d+_/, '._SL2000_')
              .replace(/\._SR\d+,\d+,\d+,\d+_/, '._SL2000_')
              .replace(/\._AC_/, '._SL2000_AC_')
              .replace(/\._UX\d+_/, '._SL2000_')
              .replace(/\._UY\d+_/, '._SL2000_');
            
            if (!images.includes(highResUrl)) {
              images.push(highResUrl);
            }
          }
        });
      });
      
      // Strategy 4: Get any image that looks like a product image
      const allImages = document.querySelectorAll('img');
      allImages.forEach((el: Element) => {
        const img = el as HTMLImageElement;
        if (img.src && 
            (img.src.includes('images-na.ssl-images-amazon.com') || 
             img.src.includes('m.media-amazon.com')) &&
            img.src.includes('amazon.com') &&
            !img.src.includes('logo') &&
            !img.src.includes('icon') &&
            img.width > 100 && 
            img.height > 100) {
          
          let highResUrl = img.src
            .replace(/\._SS\d+_/, '._SL2000_')
            .replace(/\._SY\d+_/, '._SL2000_')
            .replace(/\._SX\d+_/, '._SL2000_')
            .replace(/\._SR\d+,\d+_/, '._SL2000_')
            .replace(/\._SR\d+,\d+,\d+,\d+_/, '._SL2000_')
            .replace(/\._AC_/, '._SL2000_AC_')
            .replace(/\._UX\d+_/, '._SL2000_')
            .replace(/\._UY\d+_/, '._SL2000_');
          
          if (!images.includes(highResUrl)) {
            images.push(highResUrl);
          }
        }
      });
      
      // Strategy 5: Get images from any source that looks like a product image
      const allImageElements = document.querySelectorAll('img[src*="amazon"], img[src*="images-na"], img[src*="m.media-amazon"]');
      allImageElements.forEach((el: Element) => {
        const img = el as HTMLImageElement;
        if (img.src && 
            img.src.includes('amazon.com') &&
            !img.src.includes('logo') &&
            !img.src.includes('icon') &&
            !img.src.includes('sprite') &&
            !img.src.includes('transparent') &&
            img.width > 50 && 
            img.height > 50) {
          
          let highResUrl = img.src
            .replace(/\._SS\d+_/, '._SL2000_')
            .replace(/\._SY\d+_/, '._SL2000_')
            .replace(/\._SX\d+_/, '._SL2000_')
            .replace(/\._SR\d+,\d+_/, '._SL2000_')
            .replace(/\._SR\d+,\d+,\d+,\d+_/, '._SL2000_')
            .replace(/\._AC_/, '._SL2000_AC_')
            .replace(/\._UX\d+_/, '._SL2000_')
            .replace(/\._UY\d+_/, '._SL2000_')
            .replace(/\._UL\d+_/, '._SL2000_')
            .replace(/\._SR\d+,\d+_/, '._SL2000_');
          
          if (!images.includes(highResUrl)) {
            images.push(highResUrl);
          }
        }
      });
      
      return images.slice(0, 15); // Increased limit to 15 images
    });
    
    log('success', `Extracted ${imageUrls.length} high-resolution images`);
    return imageUrls;
    
  } catch (error: any) {
    log('warning', `Failed to extract images: ${error.message}`);
    return [];
  }
}

/**
 * Extract full product description from product page
 */
async function extractFullDescription(page: Page): Promise<{
  description: string;
  features: string[];
  specifications: { [key: string]: string };
}> {
  try {
    const productData = await page.evaluate(() => {
      const data = {
        description: '',
        features: [] as string[],
        specifications: {} as { [key: string]: string }
      };
      
      // Extract description from multiple sources with better selectors
      const descriptionSelectors = [
        // Primary description selectors
        '#productDescription p',
        '#productDescription',
        '#feature-bullets ul li',
        '.a-expander-content p',
        '[data-automation-id="product-description"]',
        '.a-section.a-spacing-medium.a-spacing-top-small',
        '#feature-bullets',
        '.a-unordered-list.a-vertical.a-spacing-mini li',
        '[data-automation-id="feature-bullets"] li',
        // Additional selectors for different page layouts
        '.a-section.a-spacing-base p',
        '.a-section.a-spacing-base .a-text-left',
        '.a-section.a-spacing-base .a-text-center',
        '.a-section.a-spacing-base .a-text-right',
        // Product details sections
        '#productDetails_detailBullets_sections1 p',
        '#productDetails_techSpec_section_1 p',
        '.a-keyvalue p',
        '#detail-bullets p',
        '.a-expander-content p',
        // Alternative description containers
        '[data-csa-c-type="product-description"] p',
        '[data-csa-c-type="product-description"]',
        '.a-section[data-csa-c-type="product-description"] p',
        '.a-section[data-csa-c-type="product-description"]',
        // More comprehensive selectors
        '.a-section.a-spacing-base:not(.a-spacing-top-base) p',
        '.a-section.a-spacing-base:not(.a-spacing-top-base) div',
        '.a-section.a-spacing-base:not(.a-spacing-top-base) span',
        // Product information sections
        '#productDescription_0 p',
        '#productDescription_1 p',
        '#productDescription_2 p',
        // Feature and description text
        '.a-unordered-list li',
        '.a-list-item',
        '.a-text-left p',
        '.a-text-center p',
        '.a-text-right p'
      ];
      
      let descriptionText = '';
      let allText = '';
      
      // Collect all text from description selectors
      for (const selector of descriptionSelectors) {
        try {
          const elements = document.querySelectorAll(selector);
          if (elements.length > 0) {
            const texts = Array.from(elements)
              .map(el => el.textContent?.trim())
              .filter(text => text && text.length > 5 && !text.includes('Amazon.com') && !text.includes('Customer Reviews'));
            
            if (texts.length > 0) {
              allText += texts.join(' ') + ' ';
            }
          }
        } catch (e) {
          // Skip invalid selectors
        }
      }
      
      // Clean and format the description
      descriptionText = allText
        .replace(/\s+/g, ' ')
        .replace(/\n+/g, ' ')
        .trim();
      
      // Filter out anti-bot content
      if (descriptionText.includes('Continue shopping') || 
          descriptionText.includes('continue shopping') ||
          descriptionText.includes('robot') ||
          descriptionText.includes('captcha') ||
          descriptionText.includes('verify') ||
          descriptionText.length < 50) {
        descriptionText = '';
      }
      
      data.description = descriptionText;
      
      // If description is too short, try alternative extraction methods
      if (descriptionText.length < 100) {
        // Try to get text from any visible content area
        const alternativeSelectors = [
          '.a-section p',
          '.a-section div',
          '.a-section span',
          '.a-text-left',
          '.a-text-center', 
          '.a-text-right',
          '.a-spacing-base p',
          '.a-spacing-base div',
          '.a-spacing-base span',
          '#productDescription',
          '#feature-bullets',
          '.a-expander-content',
          '.a-section.a-spacing-medium',
          '.a-section.a-spacing-base'
        ];
        
        let alternativeText = '';
        for (const selector of alternativeSelectors) {
          try {
            const elements = document.querySelectorAll(selector);
            const texts = Array.from(elements)
              .map(el => el.textContent?.trim())
              .filter(text => text && text.length > 10 && !text.includes('Amazon.com') && !text.includes('Customer Reviews') && !text.includes('Sign In'));
            
            if (texts.length > 0) {
              alternativeText += texts.join(' ') + ' ';
            }
          } catch (e) {
            // Skip invalid selectors
          }
        }
        
        if (alternativeText.length > descriptionText.length) {
          data.description = alternativeText.replace(/\s+/g, ' ').trim();
        }
      }
      
      // Extract features with more comprehensive selectors
      const featureSelectors = [
        '#feature-bullets ul li',
        '.a-unordered-list.a-vertical.a-spacing-mini li',
        '[data-automation-id="feature-bullets"] li',
        '.a-list-item',
        '#feature-bullets li',
        '.a-unordered-list li',
        '.a-list-item span',
        '.a-list-item div'
      ];
      
      for (const selector of featureSelectors) {
        try {
          const featureEls = document.querySelectorAll(selector);
          if (featureEls.length > 0) {
            data.features = Array.from(featureEls)
              .map(el => el.textContent?.trim())
              .filter((text): text is string => 
                typeof text === 'string' && 
                text.length > 5 && 
                !text.includes('Amazon.com') && 
                !text.includes('Customer Reviews') &&
                !text.includes('See more') &&
                !text.includes('See less')
              )
              .slice(0, 20); // Increased to 20 features
            break;
          }
        } catch (e) {
          // Skip invalid selectors
        }
      }
      
      // Extract specifications with more comprehensive selectors
      const specSelectors = [
        '#productDetails_detailBullets_sections1 tr',
        '#productDetails_techSpec_section_1 tr',
        '.a-keyvalue tr',
        '#detail-bullets table tr',
        '.a-expander-content table tr',
        '.a-section table tr',
        '.a-keyvalue-item',
        '.a-text-left table tr',
        '.a-text-center table tr'
      ];
      
      for (const selector of specSelectors) {
        try {
          const specEls = document.querySelectorAll(selector);
          if (specEls.length > 0) {
            specEls.forEach(el => {
              const cells = el.querySelectorAll('td, th');
              if (cells.length >= 2) {
                const key = cells[0]?.textContent?.trim();
                const value = cells[1]?.textContent?.trim();
                if (key && value && key.length > 0 && value.length > 0) {
                  data.specifications[key] = value;
                }
              }
            });
            break;
          }
        } catch (e) {
          // Skip invalid selectors
        }
      }
      
      return data;
    });
    
    // Create comprehensive description
    let fullDescription = productData.description;
    
    if (productData.features.length > 0) {
      fullDescription += '\n\nKey Features:\n' + productData.features.join('\n');
    }
    
    if (Object.keys(productData.specifications).length > 0) {
      fullDescription += '\n\nSpecifications:\n';
      Object.entries(productData.specifications).forEach(([key, value]) => {
        fullDescription += `${key}: ${value}\n`;
      });
    }
    
    // Clean up the description
    fullDescription = fullDescription
      .replace(/\n\s*\n/g, '\n\n')
      .replace(/\s+/g, ' ')
      .trim();
    
    log('success', `Extracted description (${fullDescription.length} characters)`);
    return {
      description: fullDescription,
      features: productData.features,
      specifications: productData.specifications
    };
    
  } catch (error: any) {
    log('warning', `Failed to extract description: ${error.message}`);
    return {
      description: '',
      features: [],
      specifications: {}
    };
  }
}

/**
 * Enhance product with detailed information from product page
 */
async function enhanceProductWithDetails(page: Page, product: ScrapedProduct): Promise<EnhancedProduct> {
  log('info', `Enhancing product: ${product.title} (ASIN: ${product.asin})`);
  
  try {
    // Navigate to product page with retry and fallback to a fresh tab on frame errors
    const navigateProduct = async (targetPage: Page, url: string) => {
      let attempts = 0;
      while (attempts < 2) {
        try {
          await targetPage.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          await new Promise(resolve => setTimeout(resolve, randomBetween(1500, 3500)));
          return targetPage;
        } catch (e: any) {
          attempts++;
          if (/detached Frame|Target closed|Navigation failed/i.test(String(e?.message || '')) && attempts < 2) {
            try {
              const newTab = await targetPage.browser().newPage();
              await newTab.setUserAgent(DESKTOP_USER_AGENTS[Math.floor(Math.random() * DESKTOP_USER_AGENTS.length)]);
              await newTab.setViewport({ width: randomBetween(1366, 1920), height: randomBetween(768, 1080) });
              targetPage = newTab;
              continue;
            } catch {}
          }
          throw e;
        }
      }
      return targetPage;
    };

    page = await navigateProduct(page, product.productUrl);
    
    // Check if we're on a valid product page or anti-bot page
    const pageContent = await page.evaluate(() => {
      const bodyText = document.body.textContent || '';
      const hasContinueShopping = bodyText.includes('Continue shopping') || bodyText.includes('continue shopping');
      const hasRobotCheck = bodyText.includes('robot') || bodyText.includes('captcha') || bodyText.includes('verify');
      const hasProductTitle = document.querySelector('#productTitle, h1[data-automation-id="product-title"]');
      const url = window.location.href;
      const isProductPage = url.includes('/dp/') || url.includes('/gp/product/');
      
      return {
        hasContinueShopping,
        hasRobotCheck,
        hasProductTitle: !!hasProductTitle,
        isProductPage,
        bodyTextLength: bodyText.length
      };
    });
    
    // If we're on an anti-bot page, try alternative approaches
    if (pageContent.hasContinueShopping || pageContent.hasRobotCheck || !pageContent.isProductPage) {
      if (shouldLogAntiBotWarning(product.asin)) {
        log('warning', `Hit anti-bot page for ${product.asin}, trying alternative approach...`);
      }
      
      // Strategy A: switch to a different desktop UA and add jittered delay
      await page.setUserAgent(DESKTOP_USER_AGENTS[Math.floor(Math.random() * DESKTOP_USER_AGENTS.length)]);
      await new Promise(resolve => setTimeout(resolve, randomBetween(3000, 7000)));

      // Try navigating again
      await page.goto(product.productUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await new Promise(resolve => setTimeout(resolve, randomBetween(1500, 3500)));
      
      // Check again
      const retryPageContent = await page.evaluate(() => {
        const bodyText = document.body.textContent || '';
        const hasContinueShopping = bodyText.includes('Continue shopping') || bodyText.includes('continue shopping');
        const hasRobotCheck = bodyText.includes('robot') || bodyText.includes('captcha') || bodyText.includes('verify');
        const hasProductTitle = document.querySelector('#productTitle, h1[data-automation-id="product-title"]');
        const url = window.location.href;
        const isProductPage = url.includes('/dp/') || url.includes('/gp/product/');
        
        return {
          hasContinueShopping,
          hasRobotCheck,
          hasProductTitle: !!hasProductTitle,
          isProductPage,
          bodyTextLength: bodyText.length
        };
      });
      
      if (retryPageContent.hasContinueShopping || retryPageContent.hasRobotCheck || !retryPageContent.isProductPage) {
        // Strategy B: try mobile product page (often lighter protection)
        try {
          const asin = product.asin || extractASIN(product.productUrl);
          if (asin) {
            const mobileUrl = `https://m.amazon.com/dp/${asin}`;
            await page.setUserAgent(MOBILE_USER_AGENTS[Math.floor(Math.random() * MOBILE_USER_AGENTS.length)]);
            await page.setViewport({ width: 414, height: 896, isMobile: true, hasTouch: true });
            await new Promise(resolve => setTimeout(resolve, randomBetween(1000, 2500)));
            await page.goto(mobileUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
            await new Promise(resolve => setTimeout(resolve, randomBetween(1500, 3000)));
            const mobileOk = await page.evaluate(() => {
              const bodyText = document.body.textContent || '';
              const hasRobot = /robot|captcha|verify/i.test(bodyText);
              const title = document.querySelector('#productTitle, h1');
              const isProductPage = /\/dp\//.test(window.location.href) || !!title;
              return isProductPage && !hasRobot;
            });
            if (!mobileOk) {
              if (shouldLogAntiBotWarning(product.asin)) {
                log('warning', `Anti-bot persisted for ${product.asin} even on mobile, skipping enhancement`);
              }
              return {
                ...product,
                description: `Deal: ${product.title} - ${product.discount}% off`,
                features: [],
                specifications: {},
                imageUrls: [product.imageUrl],
                videoUrls: []
              };
            }
          }
        } catch {
          if (shouldLogAntiBotWarning(product.asin)) {
            log('warning', `Mobile fallback failed for ${product.asin}, skipping enhancement`);
          }
          return {
            ...product,
            description: `Deal: ${product.title} - ${product.discount}% off`,
            features: [],
            specifications: {},
            imageUrls: [product.imageUrl],
            videoUrls: []
          };
        }
      }
    }
    
    // Extract full product title from the page
    const fullTitle = await extractProductTitle(page);
    
    // Extract high-resolution images
    const imageUrls = await extractHighResImages(page);
    // Normalize image URLs to highest resolution variants
    const normalizedImages = imageUrls.map((url) =>
      url
        .replace(/\._SS\d+_/, '._SL2000_')
        .replace(/\._SY\d+_/, '._SL2000_')
        .replace(/\._SX\d+_/, '._SL2000_')
        .replace(/\._SR\d+,\d+_/, '._SL2000_')
        .replace(/\._SR\d+,\d+,\d+,\d+_/, '._SL2000_')
        .replace(/\._AC_/, '._SL2000_AC_')
        .replace(/\._UX\d+_/, '._SL2000_')
        .replace(/\._UY\d+_/, '._SL2000_')
    );
    
    // Extract full description
    const descriptionData = await extractFullDescription(page);
    
    // Create enhanced product with full title and description
    const enhancedProduct: EnhancedProduct = {
      ...product,
      title: fullTitle || product.title, // Use full title from product page
      description: descriptionData.description || `Deal: ${product.title} - ${product.discount}% off`,
      features: descriptionData.features,
      specifications: descriptionData.specifications,
      imageUrls: normalizedImages.length > 0 ? normalizedImages : [product.imageUrl],
      videoUrls: [] // Amazon doesn't provide video URLs in standard scraping
    };
    
    // If we still don't have a good description, try to create a better one from the title
    if (!descriptionData.description || descriptionData.description.length < 100) {
      const titleWords = product.title.split(' ');
      const keyFeatures = titleWords.filter(word => 
        word.length > 3 && 
        !['the', 'and', 'for', 'with', 'pack', 'count', 'inch', 'fl', 'oz'].includes(word.toLowerCase())
      ).slice(0, 10);
      
      if (keyFeatures.length > 0) {
        enhancedProduct.description = `Deal: ${product.title} - ${product.discount}% off. Features include: ${keyFeatures.join(', ')}.`;
      }
    }
    
    // Debug logging
    log('info', `Description length: ${descriptionData.description.length} chars`);
    log('info', `Features found: ${descriptionData.features.length}`);
    log('info', `Images found: ${imageUrls.length}`);
    if (descriptionData.description.length < 50) {
      log('warning', `Description too short (${descriptionData.description.length} chars), trying alternative extraction...`);
    }
    
    log('success', `Enhanced product with ${imageUrls.length} images, ${descriptionData.description.length} char description, and full title`);
    return enhancedProduct;
    
  } catch (error: any) {
    log('warning', `Failed to enhance product ${product.asin}: ${error.message}`);
    // Return basic product if enhancement fails
    return {
      ...product,
      description: `Deal: ${product.title} - ${product.discount}% off`,
      features: [],
      specifications: {},
      imageUrls: [product.imageUrl],
      videoUrls: []
    };
  }
}

/**
 * Simple scraping function to get basic product info
 */
async function scrapeAmazonDeals(page: Page, url: string): Promise<ScrapedProduct[]> {
  log('info', `Scraping deals from: ${url}`);
  
  const allProducts: ScrapedProduct[] = [];
  let currentPage = 1;
  const maxPages = MAX_PAGES_PER_URL; // configurable
  let workingPage: Page = page;

  async function preparePage(p: Page): Promise<void> {
    try {
      await p.setUserAgent(DESKTOP_USER_AGENTS[Math.floor(Math.random() * DESKTOP_USER_AGENTS.length)]);
      await p.setViewport({ width: randomBetween(1366, 1920), height: randomBetween(768, 1080) });
      await p.setExtraHTTPHeaders({ 'Accept-Language': Math.random() < 0.5 ? 'en-US,en;q=0.9' : 'en-GB,en;q=0.9' });
      await p.setRequestInterception(true);
      p.on('request', (req) => {
        const type = req.resourceType();
        // Keep images and stylesheets to allow src/srcset attributes to populate correctly
        if (type === 'media' || type === 'font') {
          return req.abort();
        }
        return req.continue();
      });
    } catch {}
  }

  async function recreatePage(reason: string): Promise<void> {
    try {
      if (!workingPage.isClosed()) {
        await workingPage.close();
      }
    } catch {}
    const newPage = await workingPage.browser().newPage();
    await preparePage(newPage);
    workingPage = newPage;
    if (Math.random() < 0.2) {
      log('info', `Recreated page due to: ${reason}`);
    }
  }
  
  try {
    while (currentPage <= maxPages) {
      const pageUrl = currentPage === 1 ? url : url.replace(/&ref=sr_pg_\d+/, `&ref=sr_pg_${currentPage}`);
      
      log('info', `Processing page ${currentPage}...`);
      
      // Navigate to the page with retry mechanism
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          await workingPage.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
          break;
        } catch (error: any) {
          retryCount++;
          log('warning', `Page load failed (attempt ${retryCount}/${maxRetries}): ${error.message}`);
          const msg = String(error?.message || '');
          if (/detached Frame|Target closed|Navigation failed/i.test(msg)) {
            await recreatePage('navigation error');
          }
          if (retryCount >= maxRetries) {
            log('error', `Failed to load page after ${maxRetries} attempts`);
            break;
          }
          await new Promise(resolve => setTimeout(resolve, 5000));
        }
      }
      
      if (retryCount >= maxRetries) {
        break;
      }
      
      // Wait for page to load
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Scroll to load more content
      log('info', 'Scrolling to load more content...');
      await workingPage.evaluate(async () => {
        const scrollHeight = document.body.scrollHeight;
        const viewportHeight = window.innerHeight;
        const scrollSteps = Math.ceil(scrollHeight / viewportHeight);
        
        for (let i = 0; i < Math.min(scrollSteps, 3); i++) {
          window.scrollTo(0, (i + 1) * viewportHeight);
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        // Scroll back to top
        window.scrollTo(0, 0);
        await new Promise(resolve => setTimeout(resolve, 500));
      });
      
      // Extract products
      let pageProducts: ScrapedProduct[] = [];
      
      try {
        pageProducts = await workingPage.evaluate(() => {
          const scrapedProducts: any[] = [];
          
          // Comprehensive product selectors to catch more products
          const productSelectors = [
            // Primary selectors
            '[data-component-type="s-search-result"]',
            '.s-result-item',
            '.s-card-container',
            '[data-asin]',
            
            // Deal-specific selectors
            '[data-testid="deal-card"]',
            '[data-testid="product-card"]',
            '.a-card',
            '.a-section[data-asin]',
            
            // Grid and layout selectors
            '.s-grid-item',
            '.s-include-content-margin',
            '.s-result-item[data-asin]',
            
            // Alternative selectors
            '.a-section.a-spacing-base',
            '.a-section.a-spacing-base.a-spacing-top-base',
            '.a-section.a-spacing-base.a-spacing-top-small',
            
            // Deal page specific
            '.a-section.a-spacing-base.a-spacing-top-base.a-spacing-top-small',
            '.a-section.a-spacing-base.a-spacing-top-small',
            
            // Search results
            '.s-result-item[data-asin]:not([data-asin=""])',
            '.s-result-item:has([data-asin])',
            
            // Fallback selectors
            '.a-section:has(a[href*="/dp/"])',
            '.a-section:has(a[href*="/gp/product/"])'
          ];
          
          const allProductElements = new Set();
          
          // Collect all product elements
          productSelectors.forEach(selector => {
            try {
              const elements = document.querySelectorAll(selector);
              elements.forEach(el => {
                const hasProductLink = el.querySelector('a[href*="/dp/"], a[href*="/gp/product/"], a[href*="amzn.to"]');
                if (hasProductLink) {
                  allProductElements.add(el);
                }
              });
            } catch (e) {
              // Skip invalid selectors
            }
          });
          
          // Convert to array and process
          const productElements = Array.from(allProductElements);
          
          productElements.forEach((element, index) => {
            if (index >= 50) return; // Limit to first 50 per page
            
            try {
              // Extract ASIN
              let asin = '';
              let href = '';
              
              const dataAsin = (element as Element).getAttribute('data-asin');
              if (dataAsin && /^[A-Z0-9]{10}$/.test(dataAsin)) {
                asin = dataAsin;
              }
              
              if (!asin) {
                 const links = (element as Element).querySelectorAll('a[href*="/dp/"], a[href*="/gp/product/"], a[href*="amzn.to"]');
                for (const link of links) {
                  const linkHref = link.getAttribute('href') || '';
                   const asinMatch = linkHref.match(/\/dp\/([A-Z0-9]{10})/) || linkHref.match(/\/gp\/product\/([A-Z0-9]{10})/) || linkHref.match(/amzn\.to\/.+/);
                  if (asinMatch) {
                     asin = asinMatch[1] || '';
                    href = linkHref;
                    break;
                  }
                }
              }
              
              if (!asin) return;
              
               // Extract title - comprehensive title detection
              // Ratings, review counts, prices and badges also live in links/aria-labels on a card;
              // never accept those as the product name.
              const isJunkTitle = (text: string) =>
                /out of 5( stars)?|^\d+(\.\d+)?\s*stars?\b|ratings?$|reviews?$|^[\d,.]+$|^\$|% off|^(limited time deal|deal of the day|climate pledge|best seller|amazon'?s choice)\b/i.test(text);

              const titleSelectors = [
                // Most reliable first: the search-result heading, deal-card title, and the product image alt text.
                'h2 span', '[data-cy="title-recipe"] span', '[class*="ProductCard-module__title"]', '[class*="truncate"] span',
                'img.s-image[alt]', 'img[alt][src*="/images/I/"]',
                'h2 a', 'h3 a', '.a-size-base-plus a', '.a-text-bold a',
                '.a-link-normal[href*="/dp/"]', '.a-link-normal[href*="/gp/product/"]',
                '[data-cy="title-recipe"]', '.a-size-medium',
                '.a-size-large', '.a-size-base', '.a-link-normal',
                'h2', 'h3', '.a-size-base-plus', '.a-text-bold',
                '.a-size-medium', '.a-size-large', '.a-size-base'
              ];
              
              let title = '';
              for (const selector of titleSelectors) {
                 const titleEl = (element as Element).querySelector(selector);
                 if (titleEl) {
                   const aria = (titleEl as HTMLElement).getAttribute('aria-label') || '';
                   const alt = titleEl.tagName === 'IMG' ? (titleEl as HTMLImageElement).alt || '' : '';
                   const text = titleEl.textContent || '';
                   // Visible text first: aria-labels on card links are often the star rating.
                   title = [alt, text, aria].map((s) => s.trim()).find((s) => s.length > 5 && !isJunkTitle(s)) ?? '';
                   title = title
                     .replace(/\s+/g, ' ')
                     .replace(/\|\s*Amazon.*$/i, '')
                     .replace(/–\s*Amazon.*$/i, '')
                     .replace(/Best\s*Sellers?/i, '')
                     .replace(/^Best\s*Sellers?:?\s*/i, '')
                     .replace(/^Typical:?\s*/i, '')
                     .replace(/^List:?\s*/i, '')
                     .trim();
                  if (title && title.length > 5 && !isJunkTitle(title) && !title.includes('Best Sellers') && !title.includes('Outlet')) {
                    break;
                  }
                  title = '';
                }
              }
              
              // Extract price - comprehensive price detection
              const priceSelectors = [
                '.a-price .a-offscreen',
                '.a-price-whole',
                '.a-price-current',
                '.a-price-range .a-offscreen',
                '[class*="price"] .a-offscreen',
                '.a-price .a-price-whole',
                '.a-price',
                '[class*="Price"]',
                '.a-offscreen'
              ];
              
              let price = 0;
              for (const selector of priceSelectors) {
                const priceEl = (element as Element).querySelector(selector);
                if (priceEl?.textContent) {
                  const priceText = priceEl.textContent;
                  price = parseFloat(priceText.replace(/[^\d.]/g, '')) || 0;
                  if (price > 0) break;
                }
              }
              
              // Extract original price - comprehensive detection
              const originalPriceSelectors = [
                '.a-text-strike',
                '.a-price.a-text-price .a-offscreen',
                '.a-price.a-text-price .a-price-whole',
                '[class*="strike"]',
                '[class*="was"]',
                'span[class*="List"]'
              ];
              
              let originalPrice = price;
              for (const selector of originalPriceSelectors) {
                const originalPriceEl = (element as Element).querySelector(selector);
                if (originalPriceEl?.textContent) {
                  const originalPriceText = originalPriceEl.textContent;
                  originalPrice = parseFloat(originalPriceText.replace(/[^\d.]/g, '')) || price;
                  if (originalPrice > 0) break;
                }
              }
              
              // Extract discount - comprehensive detection
              const discountSelectors = [
                '.a-badge-text',
                '.a-size-small.a-color-secondary',
                '[class*="discount"]',
                '[class*="off"]',
                '[class*="save"]',
                'span[class*="off"]'
              ];
              
              let discount = 0;
              for (const selector of discountSelectors) {
                const discountEl = (element as Element).querySelector(selector);
                if (discountEl?.textContent) {
                  const discountText = discountEl.textContent;
                  const discountMatch = discountText.match(/(\d+)%/);
                  if (discountMatch) {
                    discount = parseInt(discountMatch[1]);
                    break;
                  }
                }
              }
              
              // Calculate discount if not found
              if (discount === 0 && originalPrice > price) {
                discount = Math.round(((originalPrice - price) / originalPrice) * 100);
              }
              
              // Extract high-quality image with multiple strategies
               const imageEl = (element as Element).querySelector('img');
              let imageUrl = '';
              
              if (imageEl) {
                // Try multiple image sources in order of preference
                const imageSources = [
                  imageEl.getAttribute('data-old-hires'), // High-res version
                  imageEl.getAttribute('data-src'), // Lazy-loaded image
                  imageEl.getAttribute('src'), // Standard source
                  imageEl.getAttribute('data-a-dynamic-image'), // Dynamic image data
                  imageEl.getAttribute('data-a-hires'), // High-resolution version
                   imageEl.getAttribute('srcset') // Responsive sources
                ];
                
                for (const source of imageSources) {
                  if (source && source.length > 0) {
                    // Handle dynamic image data (JSON format)
                    if (source.startsWith('{')) {
                      try {
                        const dynamicData = JSON.parse(source);
                        const urls = Object.keys(dynamicData);
                        if (urls.length > 0) {
                          // Get the highest resolution image
                          const highestResUrl = urls.reduce((prev, current) => {
                            const prevSize = dynamicData[prev]?.[0] || 0;
                            const currentSize = dynamicData[current]?.[0] || 0;
                            return currentSize > prevSize ? current : prev;
                          });
                          imageUrl = highestResUrl;
                          break;
                        }
                      } catch (e) {
                        // Skip invalid JSON
                      }
                     } else {
                       // Handle srcset (choose the highest width)
                       if (source.includes(' ')) {
                         const candidates = source.split(',').map(s => s.trim());
                         const best = candidates.reduce((prev, cur) => {
                           const prevW = parseInt(prev.split(' ').pop() || '0');
                           const curW = parseInt(cur.split(' ').pop() || '0');
                           return curW > prevW ? cur : prev;
                         }, candidates[0]);
                         imageUrl = best.split(' ')[0];
                         if (imageUrl) break;
                       }
                      // Regular image URL
                       imageUrl = source
                         .replace(/\._SS\d+_/, '._SL2000_')
                         .replace(/\._SY\d+_/, '._SL2000_')
                         .replace(/\._SX\d+_/, '._SL2000_')
                         .replace(/\._SR\d+,\d+_/, '._SL2000_')
                         .replace(/\._SR\d+,\d+,\d+,\d+_/, '._SL2000_')
                         .replace(/\._AC_/, '._SL2000_AC_')
                         .replace(/\._UX\d+_/, '._SL2000_')
                         .replace(/\._UY\d+_/, '._SL2000_');
                      break;
                    }
                  }
                }
                
                // If no high-quality image found, try to enhance the standard URL
                if (!imageUrl && imageEl.getAttribute('src')) {
                  const standardUrl = imageEl.getAttribute('src') || '';
                  // Try to get higher resolution by modifying URL parameters
                  imageUrl = standardUrl
                    .replace(/\._SS\d+_/, '._SL1500_') // Replace small size with large
                    .replace(/\._SY\d+_/, '._SL1500_') // Replace small size with large
                    .replace(/\._SX\d+_/, '._SL1500_') // Replace small size with large
                    .replace(/\._SY\d+_/, '._SL1500_') // Replace small size with large
                    .replace(/\._SR\d+,\d+_/, '._SL1500_') // Replace small size with large
                    .replace(/\._SR\d+,\d+,\d+,\d+_/, '._SL1500_'); // Replace small size with large
                }
              }
              
              // More lenient validation - only require title and price
              if (title && price > 0 && asin && title.length > 5) {
                scrapedProducts.push({
                  title,
                  price,
                  originalPrice: originalPrice || price,
                  discount: discount || 0,
                  imageUrl,
                  productUrl: href.startsWith('http') ? href : `https://www.amazon.com${href}`,
                  category: 'Other',
                  asin
                });
              }
            } catch (error) {
              // Skip products that cause errors
            }
          });
          
          return scrapedProducts;
        });
      } catch (evaluateError: any) {
        log('warning', `Page evaluation failed: ${evaluateError.message}`);
      }
      
      // Apply category detection using normalized title only (avoid badges/labels)
      pageProducts = pageProducts.map(product => {
        const bestTitle = product.title
          .replace(/\s+/g, ' ')
          .replace(/\|\s*Amazon.*$/i, '')
          .replace(/–\s*Amazon.*$/i, '')
          .replace(/Best\s*Sellers?/i, '')
          .replace(/^Best\s*Sellers?:?\s*/i, '')
          .replace(/^Typical:?\s*/i, '')
          .replace(/^List:?\s*/i, '')
          .trim();
        const inferredCategory = detectCategory(bestTitle);
        return {
          ...product,
          title: bestTitle,
          category: inferredCategory
        };
      });
      
      log('success', `Found ${pageProducts.length} products on page ${currentPage}`);
      allProducts.push(...pageProducts);
      
      // Check if there are more pages
      const hasNextPage = await workingPage.evaluate(() => {
        const nextButton = document.querySelector('.s-pagination-next:not(.s-pagination-disabled)');
        return Boolean(nextButton);
      });
      
      if (!hasNextPage || pageProducts.length === 0) {
        log('info', `No more pages or no products found on page ${currentPage}`);
        break;
      }
      
      currentPage++;
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    log('success', `Found ${allProducts.length} total products across ${currentPage - 1} pages`);
    return allProducts;
    
  } catch (error: any) {
    log('error', `Error scraping page: ${error.message}`);
    return allProducts;
  }
}

/**
 * Sanitize and validate enhanced product data
 */
function sanitizeProductData(product: EnhancedProduct): {
  asin: string;
  uniqueId: string;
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
    // Clean and validate title
    const cleanTitle = cleanProductTitle(product.title);
    if (!cleanTitle || cleanTitle.length < 5 || /out of 5( stars)?|^\d+(\.\d+)? stars?\b/i.test(cleanTitle)) {
      log('info', `Skip: invalidTitle (${cleanTitle.slice(0, 40)})`);
      return null;
    }
    
    // Required fields validation
    if (!cleanTitle || !product.productUrl || product.price <= 0) {
      log('info', 'Skip: invalidFields');
      return null;
    }

    // Discount validation
    if (product.discount < MIN_DISCOUNT_PERCENTAGE) {
      if (Math.random() < 0.1) {
        log('info', `Skip: lowDiscount (${product.discount}% < ${MIN_DISCOUNT_PERCENTAGE}%)`);
      }
      return null;
    }

    // Generate ASIN if not available
    const asin = product.asin || extractASIN(product.productUrl) || `SCRAPED_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const uniqueId = asin;
    
    // Use enhanced description
    const description = product.description && product.description.length > 50 
      ? product.description 
      : `Deal: ${cleanTitle} - ${product.discount}% off`;
    
    // Use enhanced images
    const imageUrls = product.imageUrls && product.imageUrls.length > 0 
      ? product.imageUrls 
      : [product.imageUrl];
    
    // Empty video array
    const videoUrls: string[] = [];
    
    // Validate final data
    if (cleanTitle.length === 0 || description.length === 0) {
      return null;
    }
    
    return {
      asin,
      uniqueId,
      title: cleanTitle,
      description,
      price: product.price,
      originalPrice: product.originalPrice,
      discount: product.discount,
      category: product.category,
      imageUrls,
      videoUrls,
      affiliateLink: generateAffiliateLink(asin, product.productUrl),
    };
  } catch (error) {
    return null;
  }
}

/**
 * Main function to crawl Amazon deals with comprehensive enhancement
 */
async function crawlAmazonDeals(): Promise<void> {
  const startTime = Date.now();
  const stats: ProcessingStats = {
    totalFetched: 0,
    totalSaved: 0,
    totalSkipped: 0,
    errors: 0,
    duplicates: 0,
    pagesProcessed: 0,
    productsEnhanced: 0
  };

  let browser: Browser | null = null;

  try {
    log('info', 'Starting comprehensive Amazon deals crawler...');
    
    // Connect to database
    await connectDB();
    log('success', 'Connected to MongoDB');

    // Launch browser with stealth settings and minimal fingerprints
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
        '--disable-blink-features=AutomationControlled',
        '--disable-extensions',
        '--disable-plugins',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-blink-features=AutomationControlled',
        '--disable-features=IsolateOrigins,site-per-process',
        '--disable-site-isolation-trials',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-default-apps',
        '--disable-sync',
        '--disable-translate',
        '--hide-scrollbars',
        '--mute-audio',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-zygote',
        '--disable-gpu-sandbox',
        '--disable-software-rasterizer',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-field-trial-config',
        '--disable-ipc-flooding-protection',
        '--disable-hang-monitor',
        '--disable-prompt-on-repost',
        '--disable-client-side-phishing-detection',
        '--disable-component-extensions-with-background-pages',
        '--disable-domain-reliability',
        '--disable-features=TranslateUI',
        '--disable-ios-handoff',
        '--disable-sync-preferences',
        '--disable-background-networking',
        '--disable-default-apps',
        '--disable-extensions',
        '--disable-sync',
        '--disable-translate',
        '--hide-scrollbars',
        '--mute-audio',
        '--no-first-run',
        '--safebrowsing-disable-auto-update',
        '--ignore-certificate-errors',
        '--ignore-ssl-errors',
        '--ignore-certificate-errors-spki-list',
        `--user-agent=${DESKTOP_USER_AGENTS[Math.floor(Math.random() * DESKTOP_USER_AGENTS.length)]}`
      ]
    });

    const page = await browser.newPage();

    // Set user agent with rotation
    await page.setUserAgent(DESKTOP_USER_AGENTS[Math.floor(Math.random() * DESKTOP_USER_AGENTS.length)]);
    
    // Set viewport
    await page.setViewport({ width: 1920, height: 1080 });
    page.setDefaultNavigationTimeout(45000);
    page.setDefaultTimeout(20000);
    
    // Set extra headers to look more human
    await page.setExtraHTTPHeaders({
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Sec-Fetch-User': '?1',
      'Upgrade-Insecure-Requests': '1'
    });
    
    // Add stealth scripts to make the browser appear more human
    await page.evaluateOnNewDocument(() => {
      // Remove webdriver property
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });
      
      // Override plugins
      Object.defineProperty(navigator, 'plugins', {
        get: () => [1, 2, 3, 4, 5],
      });
      
      // Override languages
      Object.defineProperty(navigator, 'languages', {
        get: () => ['en-US', 'en'],
      });
      
      // Override permissions (typed as any to avoid TS mismatch)
      try {
        const navAny = window.navigator as any;
        const originalQuery = navAny.permissions?.query;
        if (originalQuery) {
          navAny.permissions.query = (parameters: any) => {
            if (parameters?.name === 'notifications') {
              // Returning minimal shape; cast to any to bypass TS typing
              return Promise.resolve({ state: Notification.permission } as any);
            }
            return originalQuery(parameters);
          };
        }
      } catch {}
      
      // Override chrome
      Object.defineProperty(window, 'chrome', {
        writable: true,
        enumerable: true,
        configurable: true,
        value: {
          runtime: {},
        },
      });

      // Timezone spoofing
      try {
        const IntlDateTimeFormat = Intl.DateTimeFormat;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (Intl as any).DateTimeFormat = function (...args: any[]) {
          const fmt = new (IntlDateTimeFormat as unknown as any)(...args);
          return fmt;
        };
      } catch {}
    });

    // Human-like page preparation
    await page.setViewport({ width: randomBetween(1366, 1920), height: randomBetween(768, 1080) });
      await page.setExtraHTTPHeaders({
        'Accept-Language': Math.random() < 0.5 ? 'en-US,en;q=0.9' : 'en-GB,en;q=0.9'
      });

    // Random small mouse moves to look human
    try {
      await page.mouse.move(randomBetween(50, 300), randomBetween(50, 300), { steps: randomBetween(2, 5) });
    } catch {}

    // Process each URL
    for (const url of AMAZON_DEALS_URLS) {
      try {
        log('info', `Processing URL: ${url}`);
        
        // Scrape deals from this URL
        const scrapedProducts = await scrapeAmazonDeals(page, url);
        stats.totalFetched += scrapedProducts.length;
        
        // Process each scraped product with comprehensive enhancement
        for (const scrapedProduct of scrapedProducts) {
          try {
            // Check if product already exists
            const existingProduct = await ProductModel.findOne({ asin: scrapedProduct.asin });
            if (existingProduct) {
              stats.duplicates++;
              continue;
            }

            // Enhance product with detailed information
            const enhancedProduct = await enhanceProductWithDetails(page, scrapedProduct);
            stats.productsEnhanced++;

            // Sanitize product data
    const sanitizedProduct = sanitizeProductData(enhancedProduct);
            if (!sanitizedProduct) {
              stats.totalSkipped++;
              continue;
            }

            // Save to database
            await ProductModel.create(sanitizedProduct);
            stats.totalSaved++;
            log('success', `Saved enhanced deal: ${sanitizedProduct.title} (${sanitizedProduct.discount}% off) with ${sanitizedProduct.imageUrls.length} images`);
            
            // Random delay between product enhancements to avoid detection
            const randomDelay = Math.floor(Math.random() * 3000) + 2000; // 2-5 seconds
            await new Promise(resolve => setTimeout(resolve, randomDelay));
            
          } catch (error: any) {
            stats.errors++;
            log('error', `Error processing product: ${error.message}`);
          }
        }

        // Delay between URLs
        await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_REQUESTS));
        try {
          const client = await page.target().createCDPSession();
          await client.send('Network.clearBrowserCookies');
          await client.send('Network.clearBrowserCache');
        } catch {}
        
      } catch (error: any) {
        stats.errors++;
        log('error', `Error processing URL ${url}: ${error.message}`);
      }
    }

    // Final statistics
    const duration = (Date.now() - startTime) / 1000;
    log('success', '='.repeat(50));
    log('success', 'COMPREHENSIVE AMAZON DEALS CRAWL COMPLETED');
    log('success', '='.repeat(50));
    log('info', `Duration: ${duration.toFixed(2)} seconds`);
    log('info', `Products fetched: ${stats.totalFetched}`);
    log('info', `Products enhanced: ${stats.productsEnhanced}`);
    log('info', `Products saved: ${stats.totalSaved}`);
    log('info', `Products skipped: ${stats.totalSkipped}`);
    log('info', `Duplicates found: ${stats.duplicates}`);
    log('info', `Errors encountered: ${stats.errors}`);
    log('success', '='.repeat(50));

  } catch (error: any) {
    log('error', `Fatal error in crawler: ${error.message}`);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
      log('info', 'Browser closed');
    }
    
    // Clean up debug screenshots
    cleanupDebugScreenshots();
  }
}

// Run the crawler
if (require.main === module) {
  crawlAmazonDeals()
    .then(() => {
      log('success', 'Comprehensive Amazon deals crawler completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      log('error', `Comprehensive Amazon deals crawler failed: ${error}`);
      process.exit(1);
    });
}

export default crawlAmazonDeals; 