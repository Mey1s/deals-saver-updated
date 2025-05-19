/**
 * Secure Data Fetcher
 * 
 * This module provides security-enhanced data fetching utilities that address
 * the caching issues previously experienced in production, while also
 * implementing proper security controls to protect against common API vulnerabilities.
 */

import { cache } from 'react';
import { revalidatePath, revalidateTag } from 'next/cache';
import xss from '@/lib/security/xss';

/**
 * Caching time thresholds in seconds
 */
const CACHE_TIMES = {
  SHORT: 60,          // 1 minute
  MEDIUM: 300,        // 5 minutes
  LONG: 3600,         // 1 hour
  VERY_LONG: 86400,   // 24 hours
};

/**
 * Creates a revalidation key based on entity type and ID
 */
function createRevalidationTag(entityType: string, id?: string): string {
  return id ? `${entityType}-${id}` : entityType;
}

/**
 * Secure API fetch function with built-in caching, security headers, and error handling
 */
async function secureFetch<T>(
  url: string, 
  options: RequestInit = {},
  cacheTime: number = CACHE_TIMES.MEDIUM,
  tags: string[] = []
): Promise<T> {
  // Add default security headers
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // CSRF protection
    ...options.headers,
  };

  try {
    // Add caching through Next.js fetch API with revalidation
    const response = await fetch(url, { 
      ...options,
      headers,
      next: {
        revalidate: cacheTime,
        tags: tags,
      }
    });

    if (!response.ok) {
      // Enhanced error handling with status code
      const error = new Error(`API error: ${response.status} ${response.statusText}`);
      (error as any).status = response.status;
      throw error;
    }

    // Verify content type to prevent JSON injection attacks
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Invalid response format');
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    console.error('Secure fetch error:', error);
    throw error;
  }
}

/**
 * Cached product fetcher that implements proper revalidation
 */
export const getProduct = cache(async (asin: string) => {
  if (!asin || !/^[A-Z0-9]{10}$/.test(asin)) {
    throw new Error('Invalid ASIN');
  }

  const tag = createRevalidationTag('product', asin);
  return secureFetch(`/api/products/${asin}`, {}, CACHE_TIMES.MEDIUM, [tag]);
});

/**
 * Cached products list fetcher with pagination and filtering
 */
export const getProducts = cache(async (
  page: number = 1, 
  limit: number = 12,
  category?: string,
  sortBy?: string,
  search?: string
) => {
  // Sanitize and validate inputs
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(Math.max(1, limit), 50);
  
  // Build URL with query parameters
  let url = `/api/products?page=${safePage}&limit=${safeLimit}`;
  
  if (category) {
    url += `&category=${encodeURIComponent(xss.sanitize(category))}`;
  }
  
  if (sortBy) {
    url += `&sortBy=${encodeURIComponent(xss.sanitize(sortBy))}`;
  }
  
  if (search) {
    url += `&search=${encodeURIComponent(xss.sanitize(search))}`;
  }
  
  const tags = ['products', ...(category ? [`category-${category}`] : [])];
  return secureFetch(url, {}, CACHE_TIMES.SHORT, tags);
});

/**
 * Force revalidation of product(s) cache
 */
export function revalidateProducts(asin?: string): void {
  if (asin) {
    revalidateTag(createRevalidationTag('product', asin));
  } else {
    revalidateTag('products');
  }
}

/**
 * Cached categories fetcher
 */
export const getCategories = cache(async () => {
  return secureFetch('/api/categories', {}, CACHE_TIMES.VERY_LONG, ['categories']);
});

/**
 * Safely revalidate a specific path in the application
 */
export function safeRevalidatePath(path: string): void {
  // Only allow revalidation for known paths to prevent abuse
  const allowedPaths = [
    '/',
    '/products',
    '/product',
    '/categories',
    '/about',
    '/contact',
  ];
  
  // Check if the path starts with any allowed path
  const isAllowedPath = allowedPaths.some(allowedPath => 
    path === allowedPath || path.startsWith(`${allowedPath}/`)
  );
  
  if (isAllowedPath) {
    revalidatePath(path);
  } else {
    console.warn(`Attempted to revalidate disallowed path: ${path}`);
  }
}

export default {
  getProduct,
  getProducts,
  getCategories,
  revalidateProducts,
  safeRevalidatePath,
  CACHE_TIMES,
};
