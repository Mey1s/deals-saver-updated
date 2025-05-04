'use client';

import { useTheme } from './ThemeProvider';
import Image from 'next/image';
import { useState, useEffect } from 'react';

type ThemeAwareImageProps = {
  lightSrc: string;
  darkSrc: string;
  alt: string;
  className?: string;
  fill?: boolean;
  priority?: boolean;
  width?: number;
  height?: number;
};

export default function ThemeAwareImage({
  lightSrc,
  darkSrc,
  alt,
  className,
  fill = false,
  priority = false,
  width,
  height,
}: ThemeAwareImageProps) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  // Only run this effect once to set mounted to true
  useEffect(() => {
    setMounted(true);
  }, []);
  
  // During SSR or before mounting, return a placeholder with the correct dimensions
  if (!mounted) {
    return <div className={className} style={fill ? { position: 'relative', width: '100%', height: '100%' } : undefined} />;
  }
  
  // Use the appropriate image source based on the current theme
  const src = theme === 'dark' ? darkSrc : lightSrc;
  
  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={!fill ? width : undefined}
      height={!fill ? height : undefined}
      className={className}
      priority={priority}
    />
  );
} 