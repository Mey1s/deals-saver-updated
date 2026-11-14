/**
 * Single source of truth for the details shown in the Terms of Service, Privacy Policy and other
 * contact sections. Change them here and every page picks them up.
 */
export const LEGAL = {
  /** The only contact address used for every kind of request (support, legal, privacy, business). */
  email: 'deal.whisperer.support@gmail.com',
  /** Who operates the site. A registered company name, or the owner's full legal name for a sole operator. */
  operator: '[OPERATOR LEGAL NAME]',
  /** Law that governs the Terms, and where disputes are heard. */
  governingLaw: '[COUNTRY / STATE]',
  courts: '[CITY, COUNTRY]',
  /** Date shown as "Last updated" on both documents. */
  lastUpdated: 'November 14, 2026',
} as const;

export const LEGAL_MAILTO = `mailto:${LEGAL.email}`;
