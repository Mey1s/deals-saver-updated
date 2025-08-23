# Production Admin Route 404 Troubleshooting Guide

## Quick Diagnosis

### 1. Check Debug Route First
Visit: `https://www.deal-whisperer.com/admin/debug`

This route will show you:
- Environment variables status
- Authentication token status
- JWT verification results
- Detailed error information

### 2. Common Causes & Solutions

#### A. Missing Environment Variables
**Symptoms:** Route returns 404 instead of redirecting to login

**Check these variables in your production deployment:**
```bash
AUTH_SECRET=your-secure-secret-key-here  # NOT 'change-me-in-env'
MONGODB_URI=your-mongodb-connection-string
NODE_ENV=production
```

**Fix:** Add missing environment variables to your hosting platform (Vercel, Netlify, etc.)

#### B. Invalid AUTH_SECRET
**Symptoms:** JWT verification fails

**Problem:** `AUTH_SECRET` is still set to default value `'change-me-in-env'`

**Fix:** Set a proper secret key:
```bash
AUTH_SECRET=your-super-secure-secret-key-minimum-32-characters
```

#### C. Database Connection Issues
**Symptoms:** Route crashes during authentication check

**Check:** Ensure MongoDB connection string is correct and accessible from production

#### D. Build/Deployment Issues
**Symptoms:** Route not found at all

**Check:** 
- Verify the route builds correctly (should show `ƒ /admin/add-product` in build output)
- Check hosting platform build logs for errors

### 3. Step-by-Step Troubleshooting

1. **Visit Debug Route:** `https://www.deal-whisperer.com/admin/debug`
   - If this also returns 404, the issue is with the build/deployment
   - If this works, check the output for environment variable issues

2. **Check Server Logs:**
   - Look for console.log messages starting with `[AddProductPage]` and `[requireAdmin]`
   - Look for error messages in your hosting platform's logs

3. **Verify Environment Variables:**
   - Ensure all required environment variables are set in production
   - Ensure `AUTH_SECRET` is not the default value

4. **Test Authentication Flow:**
   - Try logging in at `/login`
   - Check if the admin cookie is being set properly
   - Verify the cookie domain and security settings

### 4. Quick Fixes

#### Fix 1: Update AUTH_SECRET
```bash
# In your hosting platform environment variables
AUTH_SECRET=generate-a-secure-32-character-secret-key
```

#### Fix 2: Force Dynamic Rendering
The route now includes `export const dynamic = 'force-dynamic'` to ensure proper server-side execution.

#### Fix 3: Enhanced Error Handling
The route now includes comprehensive logging and proper error handling to diagnose issues.

### 5. Contact Developer
If the issue persists after checking the above:

1. Share the output from `/admin/debug` route
2. Share any server logs/errors from your hosting platform
3. Confirm which environment variables are set in production

## Files Modified for Debugging
- `src/app/admin/add-product/page.tsx` - Enhanced logging and error handling
- `src/app/admin/debug/page.tsx` - New diagnostic route
- `src/lib/auth/guards.ts` - Enhanced authentication logging
- `src/lib/auth/session.ts` - Enhanced JWT verification logging
