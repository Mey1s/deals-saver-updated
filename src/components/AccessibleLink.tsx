'use client';

import React, { AnchorHTMLAttributes } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import xss from '@/lib/security/xss';

interface AccessibleLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
  external?: boolean;
  ariaLabel?: string;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  target?: string;
  rel?: string;
  prefetch?: boolean;
}

/**
 * AccessibleLink component
 * 
 * Renders a fully accessible link with proper ARIA attributes and security features.
 * - Automatically applies proper ARIA attributes
 * - Prevents XSS attacks through URL sanitization
 * - Adds appropriate security attributes for external links
 * - Works with both internal (Next.js) and external links
 */
const AccessibleLink: React.FC<AccessibleLinkProps> = ({
  href,
  children,
  external = false,
  ariaLabel,
  className = '',
  onClick,
  target,
  rel,
  prefetch,
  ...restProps
}) => {
  const router = useRouter();
  
  // Sanitize the URL to prevent XSS attacks
  const sanitizedHref = xss.safeUrl(href);
  
  // Determine if this is an external link based on href or explicit prop
  const isExternal = external || 
    (sanitizedHref.startsWith('http://') || 
    sanitizedHref.startsWith('https://')) && 
    !sanitizedHref.includes(typeof window !== 'undefined' ? window.location.hostname : '');
  
  // Set appropriate target and rel attributes for external links
  const finalTarget = target || (isExternal ? '_blank' : undefined);
  const finalRel = rel || (isExternal ? 'noopener noreferrer' : undefined);
  
  // Handle onClick with security checks
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    // For extremely suspicious URLs, prevent navigation
    if (sanitizedHref === '') {
      e.preventDefault();
      console.warn('Prevented navigation to potentially unsafe URL');
      return;
    }
    
    // Call original onClick handler if provided
    if (onClick) {
      onClick(e);
    }
  };
  
  // Use Next/Link for internal navigation
  if (!isExternal) {
    return (
      <Link 
        href={sanitizedHref}
        aria-label={ariaLabel}
        className={className}
        onClick={handleClick}
        prefetch={prefetch}
        {...restProps}
      >
        {children}
      </Link>
    );
  }
  
  // Use regular anchor for external links
  return (
    <a
      href={sanitizedHref}
      aria-label={ariaLabel}
      className={className}
      target={finalTarget}
      rel={finalRel}
      onClick={handleClick}
      {...restProps}
    >
      {children}
      {/* Add screen reader text for external links */}
      {isExternal && (
        <span className="sr-only"> (opens in a new tab)</span>
      )}
    </a>
  );
};

export default AccessibleLink;
