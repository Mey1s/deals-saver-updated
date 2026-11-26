/**
 * Advertising configuration (Google AdSense).
 *
 * Env vars (all NEXT_PUBLIC_, so they are baked in at build time — redeploy after changing):
 *   NEXT_PUBLIC_ADSENSE_CLIENT_ID     ca-pub-XXXXXXXXXXXXXXXX (AdSense → Account → Account information)
 *   NEXT_PUBLIC_SHOW_ADS              'true' / 'false'. Unset: on in production when the client ID is valid.
 *   NEXT_PUBLIC_ADSENSE_<POS>_SLOT    10-digit ad unit IDs (AdSense → Ads → By ad unit). A position
 *                                     without a real ID renders nothing; Auto ads can still fill the page.
 *   NEXT_PUBLIC_ADS_TEST_MODE         'true' shows labelled placeholders instead of real ads (layout checks).
 */

export type AdPosition = 'header' | 'sidebar' | 'content' | 'footer' | 'product' | 'category';
export type AdFormat = 'auto' | 'rectangle' | 'horizontal' | 'vertical' | 'fluid';

const CLIENT_ID = /^ca-pub-\d{16}$/;
const SLOT_ID = /^\d{10}$/;
/** Example IDs from docs/templates (1234567890, 1234567891, …), never real ad units. */
const PLACEHOLDER_SLOT = /^(123456789\d|0{10})$/;

/** Read env vars literally so Next.js can inline them in client bundles. */
const SLOT_ENV: Record<AdPosition, string | undefined> = {
  header: process.env.NEXT_PUBLIC_ADSENSE_HEADER_SLOT,
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT,
  content: process.env.NEXT_PUBLIC_ADSENSE_CONTENT_SLOT,
  footer: process.env.NEXT_PUBLIC_ADSENSE_FOOTER_SLOT,
  product: process.env.NEXT_PUBLIC_ADSENSE_PRODUCT_SLOT,
  category: process.env.NEXT_PUBLIC_ADSENSE_CATEGORY_SLOT,
};

export const AD_FORMATS: Record<AdPosition, { format: AdFormat; responsive: boolean }> = {
  header: { format: 'horizontal', responsive: true },
  sidebar: { format: 'vertical', responsive: false },
  content: { format: 'auto', responsive: true },
  footer: { format: 'horizontal', responsive: true },
  product: { format: 'auto', responsive: true },
  category: { format: 'horizontal', responsive: true },
};

/** Routes that must never show ads (no publisher content, or private). */
const NO_AD_ROUTES = [/^\/admin(\/|$)/, /^\/login(\/|$)/, /^\/api(\/|$)/];

/** The AdSense publisher ID, or null when missing or malformed. */
export function adsenseClientId(): string | null {
  const id = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();
  return id && CLIENT_ID.test(id) ? id : null;
}

/** True when the AdSense script should load on the site. */
export function shouldShowAds(): boolean {
  if (!adsenseClientId()) return false;
  const flag = process.env.NEXT_PUBLIC_SHOW_ADS;
  if (flag === 'false') return false;
  if (flag === 'true') return true;
  return process.env.NODE_ENV === 'production';
}

/** Kept for existing imports. */
export const areAdsConfigured = shouldShowAds;

export function adsTestMode(): boolean {
  return process.env.NEXT_PUBLIC_ADS_TEST_MODE === 'true';
}

/** The ad unit ID for a position, or null when none (or only a placeholder) is configured. */
export function adSlotFor(position: AdPosition): string | null {
  const slot = SLOT_ENV[position]?.trim();
  return slot && SLOT_ID.test(slot) && !PLACEHOLDER_SLOT.test(slot) ? slot : null;
}

export function adsAllowedOn(pathname: string | null): boolean {
  return !pathname || !NO_AD_ROUTES.some((route) => route.test(pathname));
}
