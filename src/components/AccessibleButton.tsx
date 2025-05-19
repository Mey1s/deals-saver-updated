'use client';

import React, { ButtonHTMLAttributes } from 'react';
import xss from '@/lib/security/xss';

interface AccessibleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'tertiary' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  ariaLabel?: string;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  tooltipText?: string;
}

/**
 * AccessibleButton component
 * 
 * Enhanced button component with comprehensive accessibility features:
 * - Enforces proper ARIA attributes for screen readers
 * - Provides visual feedback for focus, hover, and active states
 * - Includes loading states with appropriate ARIA announcements
 * - Supports icons with proper accessibility handling
 * - XSS protection for data attributes and other properties
 */
const AccessibleButton: React.FC<AccessibleButtonProps> = ({
  children,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  ariaLabel,
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  tooltipText,
  className = '',
  onClick,
  ...restProps
}) => {
  // Always provide an accessible name for the button
  const accessibleName = ariaLabel || (typeof children === 'string' ? children : undefined);
  
  // Handle tooltip safely
  const sanitizedTooltip = tooltipText ? xss.sanitize(tooltipText) : undefined;

  // Sanitize data attributes to prevent XSS
  const sanitizedProps = { ...restProps } as { [key: string]: any };
  Object.keys(sanitizedProps).forEach(key => {
    if (key.startsWith('data-') && typeof sanitizedProps[key] === 'string') {
      sanitizedProps[key] = xss.sanitize(sanitizedProps[key]);
    }
  });

  // Create proper class names based on variants
  const baseClassName = 'accessible-button';
  const variantClassName = `${baseClassName}--${variant}`;
  const sizeClassName = `${baseClassName}--${size}`;
  const widthClassName = fullWidth ? `${baseClassName}--full-width` : '';
  const loadingClassName = loading ? `${baseClassName}--loading` : '';
  const disabledClassName = disabled || loading ? `${baseClassName}--disabled` : '';

  const combinedClassName = `${baseClassName} ${variantClassName} ${sizeClassName} ${widthClassName} ${loadingClassName} ${disabledClassName} ${className}`.trim();

  // Handle click events safely
  const handleClick = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    if (loading || disabled) {
      e.preventDefault();
      return;
    }
    
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <button
      className={combinedClassName}
      onClick={handleClick}
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      aria-busy={loading}
      aria-label={accessibleName}
      title={sanitizedTooltip}
      type={restProps.type || 'button'} // Default to 'button' to avoid accidental form submissions
      {...sanitizedProps}
    >
      {/* Loading indicator */}
      {loading && (
        <span className="spinner" aria-hidden="true">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <circle
              cx="12"
              cy="12"
              r="10"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <span className="sr-only">Loading</span>
        </span>
      )}

      {/* Button content with icon positioning */}
      <span className="button-content">
        {icon && iconPosition === 'left' && (
          <span className="button-icon button-icon--left" aria-hidden="true">
            {icon}
          </span>
        )}
        
        <span className="button-text">{children}</span>
        
        {icon && iconPosition === 'right' && (
          <span className="button-icon button-icon--right" aria-hidden="true">
            {icon}
          </span>
        )}
      </span>

      <style jsx>{`
        .accessible-button {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: inherit;
          font-weight: 500;
          border-radius: 0.375rem;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          outline: none;
          border: 1px solid transparent;
        }

        .accessible-button:focus-visible {
          outline: 2px solid #0070f3;
          outline-offset: 2px;
        }

        .accessible-button--full-width {
          width: 100%;
        }

        .accessible-button--disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .accessible-button--loading {
          cursor: wait;
        }

        .button-content {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .spinner {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 1.25rem;
          height: 1.25rem;
          animation: spin 1s linear infinite;
        }

        .spinner svg {
          width: 100%;
          height: 100%;
        }

        .spinner svg circle {
          stroke: currentColor;
          opacity: 0.25;
        }

        .spinner svg circle {
          stroke-dasharray: 80;
          stroke-dashoffset: 60;
          animation: dash 1.5s ease-in-out infinite;
        }

        .accessible-button--primary {
          background-color: #0070f3;
          color: white;
        }

        .accessible-button--primary:hover:not(:disabled) {
          background-color: #0061d5;
        }

        .accessible-button--secondary {
          background-color: #f6f8fa;
          color: #24292e;
          border-color: #d1d5da;
        }

        .accessible-button--secondary:hover:not(:disabled) {
          background-color: #edf0f2;
        }

        .accessible-button--outline {
          background-color: transparent;
          color: #0070f3;
          border-color: #0070f3;
        }

        .accessible-button--outline:hover:not(:disabled) {
          background-color: rgba(0, 112, 243, 0.05);
        }

        .accessible-button--text {
          background-color: transparent;
          color: #0070f3;
          border: none;
          padding: 0;
        }

        .accessible-button--text:hover:not(:disabled) {
          text-decoration: underline;
        }

        /* Size variants */
        .accessible-button--small {
          font-size: 0.875rem;
          padding: 0.375rem 0.75rem;
        }

        .accessible-button--medium {
          font-size: 1rem;
          padding: 0.5rem 1rem;
        }

        .accessible-button--large {
          font-size: 1.125rem;
          padding: 0.75rem 1.5rem;
        }

        @keyframes spin {
          0% { transform: translate(-50%, -50%) rotate(0deg); }
          100% { transform: translate(-50%, -50%) rotate(360deg); }
        }

        @keyframes dash {
          0% { stroke-dashoffset: 80; }
          50% { stroke-dashoffset: 40; }
          100% { stroke-dashoffset: 80; }
        }

        /* Dark mode support */
        @media (prefers-color-scheme: dark) {
          .accessible-button--secondary {
            background-color: #21262d;
            color: #c9d1d9;
            border-color: #30363d;
          }
          
          .accessible-button--secondary:hover:not(:disabled) {
            background-color: #282e35;
          }
        }

        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .accessible-button, .spinner, .spinner svg circle {
            transition: none;
            animation-duration: 0.001ms !important;
          }
        }
      `}</style>
    </button>
  );
};

export default AccessibleButton;
