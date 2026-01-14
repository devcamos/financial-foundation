/**
 * NextAuth.js v5 API Route Handler
 *
 * Routes handled:
 * - /api/auth/signin - Sign in page
 * - /api/auth/signout - Sign out
 * - /api/auth/callback/[provider] - OAuth callback
 * - /api/auth/session - Get current session
 * - /api/auth/csrf - CSRF token
 */

import { handlers, auth } from "@/lib/auth"

// Export auth function for server-side use
export { auth }

// Export handlers for GET and POST requests
export const { GET, POST } = handlers
