'use client';

import { ConsentManager } from './ConsentManager';
import type { ConsentPreferences } from '@/lib/consent';

interface GoogleCMPProps {
  variant?: '2-choices' | '3-choices';
  showManageOptions?: boolean;
  onConsentChange?: (preferences: ConsentPreferences) => void;
}

/**
 * Consent banner wired to Google Consent Mode v2. Defaults and any saved choice are
 * applied earlier by CONSENT_BOOTSTRAP in the root layout <head>.
 *
 * Set NEXT_PUBLIC_USE_GOOGLE_CMP=true once Google's certified consent message is
 * published in AdSense (Privacy & messaging) — this banner then steps aside so
 * visitors don't see two.
 */
export function GoogleCMP(props: GoogleCMPProps) {
  if (process.env.NEXT_PUBLIC_USE_GOOGLE_CMP === 'true') return null;
  return <ConsentManager {...props} />;
}
