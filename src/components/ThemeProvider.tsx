'use client';

import { ReactNode, useEffect, createContext, useContext, useState, useMemo, useCallback } from 'react';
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

  // Preload theme-specific resources on mount for faster switching
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    // Preload both light and dark theme assets
    const lightImage = new window.Image();
    lightImage.src = '/shopping-pattern-light.png';
    
    const darkImage = new window.Image();
    darkImage.src = '/shopping-pattern-dark.png';
    
    // Preload logo images
    const logoLight = new window.Image();
    logoLight.src = '/logos/logo-light.png';
    
    const logoDark = new window.Image();
    logoDark.src = '/logos/logo-dark.png';
  }, []);

  // Initialize theme on mount - only runs once
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    // Get theme using the centralized utility
    const initialTheme = getCurrentTheme();
    
    // Apply theme synchronously for faster initial rendering
    if (initialTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.classList.add('dark-theme');
      document.body.style.backgroundColor = 'var(--background)';
      document.body.style.color = 'var(--foreground)';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
      document.documentElement.setAttribute('data-theme', 'light');
      document.body.classList.remove('dark-theme');
      document.body.style.backgroundColor = 'var(--background)';
      document.body.style.color = 'var(--foreground)';
    }
    
    setTheme(initialTheme);
    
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
    
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Helper function to apply theme
  const applyTheme = (newTheme: string) => {
    // Apply to document
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.classList.add('dark-theme');
      document.body.style.backgroundColor = 'var(--background)';
      document.body.style.color = 'var(--foreground)';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
      document.documentElement.setAttribute('data-theme', 'light');
      document.body.classList.remove('dark-theme');
      document.body.style.backgroundColor = 'var(--background)';
      document.body.style.color = 'var(--foreground)';
    }
  };

  // Update theme function with useCallback
  const changeTheme = useCallback((newTheme: string) => {
    // Don't update if it's the same theme
    if (newTheme === theme) return;
    
    // Update state
    setTheme(newTheme);
    
    // Apply theme
    applyTheme(newTheme);
    
    // Store preference
    localStorage.setItem('theme', newTheme);
  }, [theme]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    theme,
    setTheme: changeTheme,
  }), [theme, changeTheme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
} 