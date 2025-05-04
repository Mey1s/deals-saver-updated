'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useTheme } from './ThemeProvider';

interface ProductClientWrapperProps {
  children: ReactNode;
}

export default function ProductClientWrapper({ children }: ProductClientWrapperProps) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  useEffect(() => {
    if (!mounted) return;
    
    // Find all elements with theme-sensitive classes and add the dark class if needed
    const elements = document.querySelectorAll('.productTitle, .currentPrice, .originalPrice, .descriptionTitle, .descriptionContent, .sectionTitle, .productCardTitle, .productCategory, .cardPrice, .cardOriginalPrice, .discountBadge, .discountTag');
    
    elements.forEach((element) => {
      if (theme === 'dark') {
        element.classList.add('dark');
      } else {
        element.classList.remove('dark');
      }
    });
    
  }, [theme, mounted]);
  
  if (!mounted) return null;
  
  return <>{children}</>;
} 