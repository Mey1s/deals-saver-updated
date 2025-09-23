'use client';

import { ReactNode } from 'react';
import { trackAffiliateClick } from '@/lib/analytics';

interface BuyButtonProps {
  href: string;
  className?: string;
  iconClassName?: string;
  children: ReactNode;
}

export default function BuyButton({ href, className, iconClassName, children }: BuyButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(e) => {
        e.stopPropagation();
        try { trackAffiliateClick(href, { from: 'buy_button' }); } catch {}
      }}
    >
      {children}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className={iconClassName}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M14 5l7 7m0 0l-7 7m7-7H3"
        />
      </svg>
    </a>
  );
} 