/**
 * Logger utility that respects NODE_ENV
 * 
 * This provides console methods that are automatically disabled in production mode
 * while allowing all logs in development. Use this instead of direct console calls.
 */

const isProd = process.env.NODE_ENV === 'production';

const logger = {
  log: (...args: any[]) => {
    if (!isProd) console.log(...args);
  },
  
  warn: (...args: any[]) => {
    if (!isProd) console.warn(...args);
  },
  
  error: (...args: any[]) => {
    // We keep error logs even in production for critical issues
    console.error(...args);
  },
  
  // Custom method for development-only debugging
  debug: (...args: any[]) => {
    if (!isProd) console.log('[DEBUG]', ...args);
  },
  
  // For truly critical errors that should always be visible
  critical: (...args: any[]) => {
    console.error('[CRITICAL]', ...args);
  }
};

export default logger;
