// AdSense types
declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

// Ad configuration types
export interface AdConfig {
  slot: string;
  format: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
  responsive: boolean;
}

export interface AdPosition {
  header: AdConfig;
  sidebar: AdConfig;
  content: AdConfig;
  footer: AdConfig;
  product: AdConfig;
  category: AdConfig;
}

// Affiliate ad types
export interface AffiliateAdData {
  title: string;
  description: string;
  imageUrl: string;
  affiliateUrl: string;
  originalPrice?: number;
  currentPrice?: number;
  discount?: number;
  rating?: number;
  reviewCount?: number;
  category?: string;
  expiresAt?: string;
  sponsored?: boolean;
}

// Ad performance tracking
export interface AdPerformance {
  impressions: number;
  clicks: number;
  revenue: number;
  ctr: number;
  rpm: number;
}

// Ad placement types
export type AdPlacement = 
  | 'header'
  | 'sidebar' 
  | 'content'
  | 'footer'
  | 'product'
  | 'category'
  | 'in-content'
  | 'sticky'
  | 'popup';

// Ad format types
export type AdFormat = 
  | 'banner'
  | 'rectangle'
  | 'leaderboard'
  | 'skyscraper'
  | 'responsive'
  | 'native';

// Ad targeting options
export interface AdTargeting {
  category?: string;
  pageType?: string;
  userLocation?: string;
  deviceType?: 'desktop' | 'mobile' | 'tablet';
  userInterest?: string[];
}

// Ad loading states
export type AdLoadingState = 
  | 'loading'
  | 'loaded'
  | 'error'
  | 'no-ad'
  | 'blocked';

// Ad event types
export interface AdEvents {
  onLoad?: () => void;
  onError?: (error: Error) => void;
  onClick?: () => void;
  onImpression?: () => void;
}

// Ad manager configuration
export interface AdManagerConfig {
  enabled: boolean;
  testMode: boolean;
  positions: Partial<Record<AdPlacement, AdConfig>>;
  targeting: AdTargeting;
  events: AdEvents;
}

// Environment variables for ads
export interface AdEnvironment {
  NEXT_PUBLIC_ADSENSE_CLIENT_ID?: string;
  NEXT_PUBLIC_ADSENSE_HEADER_SLOT?: string;
  NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT?: string;
  NEXT_PUBLIC_ADSENSE_CONTENT_SLOT?: string;
  NEXT_PUBLIC_ADSENSE_FOOTER_SLOT?: string;
  NEXT_PUBLIC_ADSENSE_PRODUCT_SLOT?: string;
  NEXT_PUBLIC_ADSENSE_CATEGORY_SLOT?: string;
}
