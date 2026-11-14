'use client';

import type { ReactNode } from 'react';
import { trackAffiliateClick } from '@/lib/analytics';

interface AffiliateButtonProps {
  href: string;
  asin: string;
  source: string;
  className?: string;
  children: ReactNode;
}

/** Outbound Amazon link with click tracking. `rel=sponsored` marks it as an affiliate link for search engines. */
export default function AffiliateButton({ href, asin, source, className, children }: AffiliateButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className={className}
      onClick={() => trackAffiliateClick(href, { asin, from: source })}
    >
      {children}
    </a>
  );
}
