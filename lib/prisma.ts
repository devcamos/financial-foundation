/**
 * Prisma Client Singleton
 *
 * This is a best practice pattern for Next.js
 * - Prevents multiple Prisma Client instances in development (hot reload)
 * - Ensures single connection pool in production
 * - Type-safe database access
 *
 * Compatible with PostgreSQL (Vercel Postgres, Supabase, Neon, etc.)
 */

import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Create Prisma Client (PostgreSQL works directly without adapters in Prisma 6)
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
