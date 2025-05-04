'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useTheme } from './ThemeProvider';

interface ProductThemeWrapperProps {
  children: ReactNode;
}

export default function ProductThemeWrapper({ children }: ProductThemeWrapperProps) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  // Only run client-side
  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Set data-theme attribute on body element
  useEffect(() => {
    if (!mounted) return;
    
    // Set theme data attribute on body
    document.body.setAttribute('data-theme', theme);
    
  }, [theme, mounted]);
  
  if (!mounted) {
    // Prevent layout shift during hydration
    return null;
  }
  
  return <>{children}</>;
} 