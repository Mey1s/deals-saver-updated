import { NextResponse, NextRequest } from 'next/server';
import { withAccessibility } from './lib/middleware/accessibility';
import { withSecurity } from './lib/middleware/security';
import { withCsp } from './lib/middleware/csp';

// Combine middlewares in order of execution
export default withSecurity(
  withAccessibility(
    withCsp(
      async function middleware(request: NextRequest) {
        // Allow the middleware chain to process the request
        return NextResponse.next();
      }
    )
  )
);

// Define which routes this middleware should run on
export const config = {
  matcher: [
    // Match all routes except:
    // - Assets (public/, _next/, favicon.ico, etc.)
    // - API routes that require specific handling
    '/((?!_next/static|_next/image|favicon.ico|.*.svg).*)',
  ],
};
