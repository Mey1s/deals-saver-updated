import { ClassValue, clsx } from 'clsx';

/**
 * Combines multiple class values into a single className string
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
} 