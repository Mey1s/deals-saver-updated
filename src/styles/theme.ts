/**
 * Theme configuration
 * Central theme definition for the application
 */

// Theme colors for light and dark modes
export const themeColors = {
  light: {
    background: '#ffffff',
    foreground: '#171717',
    primary: '#ff5722',
    primaryDark: '#e64a19',
    primaryLight: '#ff8a65',
    cardBg: '#ffffff',
    cardBorder: '#e5e7eb',
    inputBg: '#ffffff',
    inputBorder: '#d1d5db',
    inputFocusRing: 'rgba(255, 87, 34, 0.5)',
    buttonHover: '#e64a19',
    textSecondary: '#424242',
    textTertiary: '#616161',
  },
  dark: {
    background: '#121212',
    foreground: '#f5f5f5',
    primary: '#ff5722', // Same as light for consistency
    primaryDark: '#e64a19',
    primaryLight: '#ff8a65',
    cardBg: '#1f2937',
    cardBorder: '#374151',
    inputBg: '#1f2937',
    inputBorder: '#4b5563',
    inputFocusRing: 'rgba(255, 87, 34, 0.5)',
    buttonHover: '#ff8a65',
    textSecondary: '#e0e0e0',
    textTertiary: '#bdbdbd',
  }
};

// Tailwind utility classes organized by purpose
export const themeClasses = {
  // Text colors
  text: {
    primary: 'text-gray-900 dark:text-white',
    secondary: 'text-gray-700 dark:text-white',
    tertiary: 'text-gray-600 dark:text-white',
    white: 'text-white', // Always white, be careful with this one
    error: 'text-red-600 dark:text-red-400',
    success: 'text-green-600 dark:text-green-400',
    warning: 'text-yellow-700 dark:text-yellow-400',
    info: 'text-blue-600 dark:text-blue-400',
    primaryColor: 'text-[var(--primary)] dark:text-[var(--primary-light)]',
  },
  
  // Background colors
  bg: {
    primary: 'bg-white dark:bg-gray-900',
    secondary: 'bg-gray-100 dark:bg-gray-800',
    tertiary: 'bg-gray-200 dark:bg-gray-700',
    accent: 'bg-[var(--primary)]', // Uses theme primary color
    highlight: 'bg-yellow-100 dark:bg-yellow-800',
  },
  
  // Border colors
  border: {
    primary: 'border-gray-200 dark:border-gray-800',
    secondary: 'border-gray-300 dark:border-gray-700',
    accent: 'border-[var(--primary)] dark:border-[var(--primary-light)]',
  },
  
  // Button styles
  button: {
    primary: 'bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] dark:hover:bg-[var(--button-hover)] transition-colors',
    secondary: 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors',
    outline: 'border border-[var(--primary)] text-[var(--primary)] dark:text-[var(--primary-light)] hover:bg-[color:var(--primary-light)]/10 transition-colors',
  },
  
  // Card styles
  card: 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-sm',
  
  // Input styles
  input: 'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:border-[var(--primary)] rounded-md',

  // Badge styles
  badge: {
    base: 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
    primary: 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-light',
    secondary: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-white',
    success: 'bg-green-100 dark:bg-green-800 text-green-700 dark:text-white',
    danger: 'bg-red-100 dark:bg-red-800 text-red-700 dark:text-white',
    warning: 'bg-yellow-100 dark:bg-yellow-700 text-yellow-700 dark:text-white',
    info: 'bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-white',
  },

  // Alert styles
  alert: {
    base: 'rounded-md p-4',
    info: 'bg-blue-50 dark:bg-blue-800 text-blue-700 dark:text-white',
    success: 'bg-green-50 dark:bg-green-800 text-green-700 dark:text-white',
    warning: 'bg-yellow-50 dark:bg-yellow-700 text-yellow-700 dark:text-white',
    danger: 'bg-red-50 dark:bg-red-800 text-red-700 dark:text-white',
  }
}; 