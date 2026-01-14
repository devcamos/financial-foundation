# Account Creation Fix

## Issue
Internal server error when creating an account in Financial Foundation app.

## Root Cause
The Prisma Client was using a relative path (`file:./dev.db`) with the libsql adapter, which can cause issues with path resolution in Next.js server-side code.

## Solution Applied

### 1. Improved Error Handling
Updated `/app/api/auth/register/route.ts` to return more detailed error messages in development mode, making it easier to debug issues.

### 2. Fixed Database Path
Updated `/lib/prisma.ts` to convert relative database paths to absolute paths before passing to the libsql adapter.

## Where Accounts Are Created

Accounts are created in the following location:

**API Route:** `/app/api/auth/register/route.ts`

**Flow:**
1. User submits signup form at `/signup`
2. Form calls `POST /api/auth/register`
3. Route validates input using Zod schema
4. Checks if user already exists
5. Hashes password using bcrypt
6. Creates user in database using Prisma:
   ```typescript
   const user = await prisma.user.create({
     data: {
       name,
       email,
       passwordHash,
       emailVerified: new Date(),
       isActive: true,
     }
   })
   ```

**Database:** SQLite database at `dev.db` (or path specified in `DATABASE_URL`)

**User Model:** Defined in `prisma/schema.prisma` with fields:
- id (String, cuid)
- name (String, optional)
- email (String, unique)
- passwordHash (String, bcrypt hash)
- emailVerified (DateTime, optional)
- isActive (Boolean, default: true)
- loginAttempts (Int, default: 0)
- lockedUntil (DateTime, optional)
- createdAt, updatedAt (timestamps)

## Testing

To test account creation:
1. Navigate to http://localhost:6001/signup
2. Fill in name, email, and password
3. Submit the form
4. Check browser console and server logs for any errors
5. If successful, you'll be redirected to login page

## Alternative Fix (If Issues Persist)

If the libsql adapter continues to cause issues, you can use standard Prisma Client without the adapter for local SQLite:

```typescript
// In lib/prisma.ts - Alternative approach
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })
```

This removes the libsql adapter dependency for local SQLite files.


