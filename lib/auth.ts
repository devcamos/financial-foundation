/**
 * NextAuth.js v5 Auth Instance
 * 
 * This file exports the auth instance for server-side use.
 * The configuration is in auth-config.ts
 */

import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth-config"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"

// Get AUTH_SECRET from environment
// In development, generate a default secret if not provided
const AUTH_SECRET = process.env.AUTH_SECRET || (process.env.NODE_ENV === 'development' ? 'dev-secret-key-change-in-production' : undefined)

if (!AUTH_SECRET) {
  throw new Error("AUTH_SECRET environment variable is required. Please set it in your .env.local file. Generate one with: openssl rand -base64 32")
}

// Combine config with adapter and secret
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: AUTH_SECRET,
  // Note: Using PrismaAdapter for OAuth account management
  // JWT strategy is used for session management
  adapter: PrismaAdapter(prisma) as any,
})
