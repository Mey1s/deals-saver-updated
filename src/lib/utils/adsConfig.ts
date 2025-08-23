/**
 * Utility functions for advertisement configuration
 */

/**
 * Check if ads should be displayed based on environment variables
 * @returns {boolean} True if ads should be shown, false otherwise
 */
export function shouldShowAds(): boolean {
  // Check if SHOW_ADS environment variable is set
  const showAds = process.env.NEXT_PUBLIC_SHOW_ADS;
  
  // If SHOW_ADS is explicitly set to 'false', don't show ads
  if (showAds === 'false') {
    return false;
  }
  
  // If SHOW_ADS is explicitly set to 'true', show ads
  if (showAds === 'true') {
    return true;
  }
  
  // Default behavior: show ads in production if AdSense is configured
  return (
    process.env.NODE_ENV === 'production' && 
    Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID)
  );
}

/**
 * Check if ads are enabled and properly configured
 * @returns {boolean} True if ads are enabled and configured
 */
export function areAdsConfigured(): boolean {
  return shouldShowAds() && Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID);
}
