'use client';

import { ReactNode, useEffect, createContext, useContext, useState, useMemo } from 'react';
import { getCurrentTheme } from '@/styles'; // Import from centralized styles

// Create theme context
interface ThemeContextType {
  theme: string;
  setTheme: (theme: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  setTheme: () => {},
});

// Hook to use theme
export const useTheme = () => useContext(ThemeContext);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<string>('light');
  const [mounted, setMounted] = useState(false);

  // Initialize theme on mount - only runs once
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    // Get theme using the centralized utility
    const initialTheme = getCurrentTheme();
    setTheme(initialTheme);
    applyTheme(initialTheme);
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem('theme')) {
        const newTheme = e.matches ? 'dark' : 'light';
        setTheme(newTheme);
        applyTheme(newTheme);
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    setMounted(true);
    
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Helper function to apply theme
  const applyTheme = (newTheme: string) => {
    console.log('Applying theme:', newTheme);
    
    // Apply to document
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
      document.body.classList.add('dark-theme');
      console.log('Dark mode classes applied');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
      document.body.classList.remove('dark-theme');
    }
  };

  // Update theme function with performance optimizations
  const changeTheme = (newTheme: string) => {
    // Don't update if it's the same theme
    if (newTheme === theme) return;
    
    console.log('Theme changing from', theme, 'to', newTheme);
    
    // Update state
    setTheme(newTheme);
    
    // Apply theme
    applyTheme(newTheme);
    
    // Store preference
    localStorage.setItem('theme', newTheme);
  };

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    theme,
    setTheme: changeTheme,
  }), [theme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
} 