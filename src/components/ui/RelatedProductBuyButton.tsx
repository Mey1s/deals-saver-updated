'use client';

import { ReactNode } from 'react';
import { trackAffiliateClick } from '@/lib/analytics';

interface RelatedProductBuyButtonProps {
  href: string;
  className?: string;
  children: ReactNode;
}

export default function RelatedProductBuyButton({ href, className, children }: RelatedProductBuyButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(e) => {
        e.stopPropagation();
        try { trackAffiliateClick(href, { from: 'related_product_buy_button' }); } catch {}
      }}
    >
      {children}
    </a>
  );
}