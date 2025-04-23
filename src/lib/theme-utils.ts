/**
 * Theme utility functions for consistent light/dark mode styling
 */

// Get the current theme (client-side only)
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

// Generate classes for components that should work in both light and dark modes
export const getThemeClasses = {
  // Text colors
  text: {
    primary: 'text-gray-900 dark:text-white',
    secondary: 'text-gray-700 dark:text-gray-300',
    tertiary: 'text-gray-500 dark:text-gray-400',
    white: 'text-white', // Always white, be careful with this one
    error: 'text-red-600 dark:text-red-400',
    success: 'text-green-600 dark:text-green-400',
    warning: 'text-yellow-600 dark:text-yellow-400',
    info: 'text-blue-600 dark:text-blue-400',
    primaryColor: 'text-[var(--primary)]',
  },
  
  // Background colors
  bg: {
    primary: 'bg-white dark:bg-gray-900',
    secondary: 'bg-gray-100 dark:bg-gray-800',
    tertiary: 'bg-gray-200 dark:bg-gray-700',
    accent: 'bg-[var(--primary)]', // Uses theme primary color
    highlight: 'bg-yellow-100 dark:bg-yellow-900',
  },
  
  // Border colors
  border: {
    primary: 'border-gray-200 dark:border-gray-800',
    secondary: 'border-gray-300 dark:border-gray-700',
    accent: 'border-[var(--primary)]',
  },
  
  // Button styles
  button: {
    primary: 'bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] transition-colors',
    secondary: 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors',
    outline: 'border border-[var(--primary)] text-[var(--primary)] hover:bg-[color:var(--primary-light)]/10 transition-colors',
  },
  
  // Card styles
  card: 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-sm',
  
  // Input styles
  input: 'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:border-[var(--primary)] rounded-md',
};

/**
 * Use this function to get appropriate text color classes for different backgrounds
 * @param background The background color or class
 * @returns Classes for text that will be visible on the given background
 */
export const getTextColorForBackground = (background: string): string => {
  // Common background cases and their appropriate text colors
  switch (background) {
    case 'bg-[var(--primary)]':
    case 'bg-[var(--primary-dark)]':
    case 'bg-red-500':
    case 'bg-blue-500':
    case 'bg-green-500':
    case 'bg-gray-900':
    case 'bg-black':
      return 'text-white';
      
    case 'bg-white':
    case 'bg-gray-100':
    case 'bg-yellow-100':
      return 'text-gray-900';
      
    case 'dark:bg-gray-800':
    case 'dark:bg-gray-900':
      return 'dark:text-white';
      
    // Default case - use theme-aware colors
    default:
      return 'text-gray-900 dark:text-white';
  }
}; 