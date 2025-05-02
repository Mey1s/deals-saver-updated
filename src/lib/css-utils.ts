/**
 * Utility for merging CSS module classnames
 * This is a simpler version than the Tailwind-based cn utility
 */
export function mergeClasses(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
} 