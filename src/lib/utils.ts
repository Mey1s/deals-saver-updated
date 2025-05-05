import { ClassValue, clsx } from 'clsx';

/**
 * Combines multiple class values into a single className string
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Validates and formats an Amazon affiliate link
 * This ensures the link is correctly formatted and will work properly
 * @param url The affiliate link to validate and format
 * @returns The formatted affiliate link
 */
export const formatAffiliateLink = (url: string): string => {
  try {
    if (!url) return '';
    
    // Create URL object to work with the link
    const urlObj = new URL(url);
    
    // Handle Amazon short links (amzn.to)
    if (urlObj.hostname === 'amzn.to') {
      // Short links should be used as-is, they already contain affiliate info
      return url;
    }
    
    // Make sure it's an Amazon URL
    if (!urlObj.hostname.includes('amazon.')) {
      console.warn('Non-Amazon affiliate link detected:', url);
      return url;
    }
    
    // Ensure the URL has a protocol
    if (!urlObj.protocol) {
      urlObj.protocol = 'https:';
    }
    
    // Get the query parameters
    const params = new URLSearchParams(urlObj.search);
    
    // Ensure 'tag' parameter exists (this is the associate tag)
    if (!params.has('tag')) {
      const associateTag = process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG;
      if (associateTag) {
        params.set('tag', associateTag);
      }
    }
    
    // Rebuild the URL with updated parameters
    urlObj.search = params.toString();
    
    return urlObj.toString();
  } catch (error) {
    console.error('Error formatting affiliate link:', error);
    // If there's an error parsing the URL, return the original
    return url;
  }
};

/**
 * Validates and formats an array of Amazon affiliate links
 * @param urls Array of affiliate links to validate and format
 * @returns Array of formatted affiliate links
 */
export const formatAffiliateLinks = (urls: string[]): string[] => {
  if (!urls || !Array.isArray(urls)) return [];
  
  return urls.map(url => formatAffiliateLink(url)).filter(url => url !== '');
}; 