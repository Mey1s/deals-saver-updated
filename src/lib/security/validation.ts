/**
 * Input Validation Library
 * 
 * This library provides a set of robust validators for different types of input
 * to help protect against malicious input and ensure data integrity.
 */

import { sanitizeInput } from '../middleware/security';

// Email validation - RFC 5322 compliant
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

// ASIN validation - Amazon Standard Identification Number
export const isValidAsin = (asin: string): boolean => {
  return /^[A-Z0-9]{10}$/.test(asin);
};

// URL validation
export const isValidUrl = (url: string): boolean => {
  try {
    const parsedUrl = new URL(url);
    return ['http:', 'https:'].includes(parsedUrl.protocol);
  } catch {
    return false;
  }
};

// MongoDB ID validation
export const isValidMongoId = (id: string): boolean => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

// Price validation
export const isValidPrice = (price: number): boolean => {
  return typeof price === 'number' && isFinite(price) && price >= 0 && price < 1000000;
};

// Safe integer parsing with bounds
export const safeParseInt = (
  value: string | null, 
  defaultValue: number, 
  min: number, 
  max: number
): number => {
  if (value === null) return defaultValue;
  const parsed = parseInt(value);
  if (isNaN(parsed)) return defaultValue;
  return Math.min(Math.max(parsed, min), max);
};

// Sanitize and validate string parameter
export const sanitizeStringParam = (value: string | null, minLength = 0, maxLength = 255): string | null => {
  if (!value) return null;
  
  const sanitized = sanitizeInput(value.trim());
  if (sanitized.length < minLength || sanitized.length > maxLength) {
    return null;
  }
  
  return sanitized;
};

// Category validation
export const isValidCategory = (category: string, allowedCategories: string[]): boolean => {
  return allowedCategories.includes(category);
};

// Discount percentage validation
export const isValidDiscountPercentage = (discount: number): boolean => {
  return typeof discount === 'number' && isFinite(discount) && discount >= 0 && discount <= 100;
};

// Search query validation
export const isValidSearchQuery = (query: string): boolean => {
  // Prevent NoSQL injection in search queries
  // Block operators and JSON syntax
  const blockedPatterns = [
    /\$/, // MongoDB operators start with $
    /{.*}/, // JSON object syntax
    /\[.*\]/, // JSON array syntax
    /\.\./,  // Path traversal
    /;/,     // Command injection
    /'.*'/,  // SQL injection patterns
    /".*"/   // SQL injection patterns
  ];
  
  return !blockedPatterns.some(pattern => pattern.test(query));
};

// UUID validation
export const isValidUuid = (uuid: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
};

// Slug validation
export const isValidSlug = (slug: string): boolean => {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
};

// Safe string for database queries
export const makeSafeForDb = (input: string): string => {
  // Remove MongoDB operators
  return sanitizeInput(input)
    .replace(/\$/g, '')
    .replace(/\./g, '')
    .replace(/\{|\}/g, '');
};

/**
 * Validates an object against a schema of validators
 * @param data Object to validate
 * @param schema Schema with validation functions
 * @returns Object with validation results
 */
export const validateObject = <T extends object>(
  data: T, 
  schema: Record<keyof T, (value: any) => boolean>
): { isValid: boolean; invalidFields: string[] } => {
  const invalidFields: string[] = [];
  
  for (const key in schema) {
    if (Object.prototype.hasOwnProperty.call(schema, key)) {
      const value = data[key];
      const validator = schema[key];
      
      if (!validator(value)) {
        invalidFields.push(String(key));
      }
    }
  }
  
  return {
    isValid: invalidFields.length === 0,
    invalidFields
  };
};

export default {
  isValidEmail,
  isValidAsin,
  isValidUrl,
  isValidMongoId,
  isValidPrice,
  safeParseInt,
  sanitizeStringParam,
  isValidCategory,
  isValidDiscountPercentage,
  isValidSearchQuery,
  isValidUuid,
  isValidSlug,
  makeSafeForDb,
  validateObject
};
