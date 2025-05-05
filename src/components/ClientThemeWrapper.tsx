'use client';

import { ReactNode, useState, useEffect } from 'react';
import { useTheme } from './ThemeProvider';

export default function ClientThemeWrapper({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Prevent hydration mismatch
  if (!mounted) {
    return <div style={{ visibility: 'hidden' }}>{children}</div>;
  }

  return <div data-theme={theme}>{children}</div>;
} 