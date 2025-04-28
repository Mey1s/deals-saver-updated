/**
 * Central export point for all styling utilities
 */

// Re-export theme utilities
export * from './theme';

// Export utility functions
export { cn } from '../lib/utils';

// Export function to get current theme (client-side only)
export const getCurrentTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined') return 'light';
  
  // Check for saved theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }
  
  // Check system preference
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}; 