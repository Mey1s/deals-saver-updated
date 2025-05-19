'use client';

import React, { useState, useEffect } from 'react';
import Image, { ImageProps } from 'next/image';
import xss from '@/lib/security/xss';

interface AccessibleImageProps extends Omit<ImageProps, 'alt'> {
  alt: string;
  caption?: string;
  longDescription?: string;
  decorative?: boolean;
  fallbackSrc?: string;
  onLoadingComplete?: (img: HTMLImageElement) => void;
}

/**
 * AccessibleImage component
 * 
 * Enhanced Image component with full accessibility features:
 * - Enforces proper alt text usage
 * - Supports ARIA attributes for better screen reader support
 * - Provides loading indicators for slower connections
 * - Implements fallback for broken images
 * - Properly handles decorative images
 * - Supports extended descriptions for complex images
 * - Prevents XSS attacks through URL sanitization
 */
const AccessibleImage: React.FC<AccessibleImageProps> = ({
  src,
  alt,
  caption,
  longDescription,
  decorative = false,
  fallbackSrc,
  onLoadingComplete,
  ...rest
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Sanitize the src URL to prevent XSS attacks
  const sanitizedSrc = typeof src === 'string' ? xss.safeUrl(src) : src;
  const sanitizedFallback = fallbackSrc ? xss.safeUrl(fallbackSrc) : '/placeholder-image.jpg';

  // Reset loading and error when src changes
  useEffect(() => {
    setLoading(true);
    setError(false);
  }, [src]);

  // Handle image loading completion
  const handleLoadingComplete = (img: HTMLImageElement) => {
    setLoading(false);
    if (onLoadingComplete) {
      onLoadingComplete(img);
    }
  };

  // Handle image loading error
  const handleError = () => {
    setError(true);
    setLoading(false);
  };

  // Create a unique ID for the image description if needed
  const descriptionId = longDescription ? `img-desc-${Math.random().toString(36).substring(2, 9)}` : undefined;

  return (
    <div className="accessible-image-container" style={{ position: 'relative' }}>
      {/* Image with all necessary accessibility attributes */}
      <Image
        src={error && fallbackSrc ? sanitizedFallback : sanitizedSrc}
        alt={decorative ? '' : alt}
        aria-hidden={decorative}
        onLoadingComplete={handleLoadingComplete}
        onError={handleError}
        aria-describedby={descriptionId}
        {...rest}
      />

      {/* Loading indicator */}
      {loading && (
        <div 
          role="status"
          aria-label="Image loading"
          className="loading-indicator"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(255, 255, 255, 0.8)',
            padding: '0.5rem',
            borderRadius: '4px',
            fontSize: '0.875rem'
          }}
        >
          <span className="sr-only">Loading image</span>
          {/* Visually shown loading indicator */}
          <svg 
            aria-hidden="true" 
            className="loading-spinner" 
            style={{ width: '1.5rem', height: '1.5rem', animation: 'spin 1s linear infinite' }}
            viewBox="0 0 24 24"
          >
            <circle 
              cx="12" 
              cy="12" 
              r="10" 
              stroke="currentColor" 
              strokeWidth="4" 
              fill="none" 
              strokeDasharray="62.83" 
              strokeDashoffset="31.42" 
            />
          </svg>
        </div>
      )}

      {/* Image caption */}
      {caption && (
        <figcaption style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
          {caption}
        </figcaption>
      )}

      {/* Extended description for screen readers */}
      {longDescription && (
        <p id={descriptionId} className="sr-only">
          {longDescription}
        </p>
      )}

      {/* Error message for screen readers */}
      {error && !fallbackSrc && (
        <div role="alert" className="sr-only">
          Image failed to load
        </div>
      )}

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AccessibleImage;
