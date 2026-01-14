/**
 * NextAuth.js v5 Configuration
 *
 * This configuration provides:
 * 1. Email/Password authentication (Credentials Provider)
 * 2. OAuth authentication (Google, GitHub - optional)
 * 3. Session management (JWT or database)
 * 4. Security best practices
 */

import { type NextAuthConfig } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import { prisma } from "@/lib/prisma"
import { verifyPassword } from "@/lib/auth-utils"

// Environment variables for OAuth (optional)
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET

export const authConfig: NextAuthConfig = {
  basePath: "/api/auth",

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: "/login",
    signOut: "/login",
    error: "/login",
  },

  providers: [
    // Email/Password Authentication
    CredentialsProvider({
      name: "Email & Password",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "you@example.com"
        },
        password: {
          label: "Password",
          type: "password"
        }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required")
        }

        const email = credentials.email as string
        const password = credentials.password as string

        // Find user in database
        let user
        try {
          user = await prisma.user.findUnique({
            where: { email }
          })
        } catch (dbError) {
          // Log full error details for debugging
          console.error('Database error during login:', dbError)
          console.error('Error details:', {
            message: dbError instanceof Error ? dbError.message : String(dbError),
            stack: dbError instanceof Error ? dbError.stack : undefined,
            name: dbError instanceof Error ? dbError.name : undefined
          })
          // For database connection errors, provide a more helpful message
          // but still don't reveal if user exists
          if (dbError instanceof Error && (
            dbError.message.includes('connection') || 
            dbError.message.includes('database') ||
            dbError.message.includes('ECONNREFUSED') ||
            dbError.message.includes('ENOENT') ||
            dbError.message.includes('timeout') ||
            dbError.message.includes('URL_INVALID') ||
            dbError.message.includes('undefined')
          )) {
            throw new Error("Database connection error. Please try again later.")
          }
          // For other errors, use generic message
          throw new Error("Invalid email or password")
        }

        // Security: Always return the same error message whether user exists or not
        // This prevents email enumeration attacks
        if (!user) {
          throw new Error("Invalid email or password")
        }

        // Check if account is locked
        if (user.lockedUntil && user.lockedUntil > new Date()) {
          throw new Error("Account is temporarily locked. Please try again later.")
        }

        // Check if account is active
        if (!user.isActive) {
          throw new Error("Account is deactivated. Please contact support.")
        }

        // Verify password
        if (!user.passwordHash) {
          throw new Error("Please sign in with your OAuth provider")
        }

        const isValidPassword = await verifyPassword(
          password,
          user.passwordHash
        )

        if (!isValidPassword) {
          // Increment failed login attempts
          const newAttempts = (user.loginAttempts || 0) + 1
          let lockedUntil = null

          // Lock after 5 failed attempts for 30 minutes
          if (newAttempts >= 5) {
            lockedUntil = new Date(Date.now() + 30 * 60 * 1000)
          }

          await prisma.user.update({
            where: { id: user.id },
            data: {
              loginAttempts: newAttempts,
              lockedUntil,
            }
          })

          throw new Error("Invalid email or password")
        }

        // Reset login attempts on successful login
        await prisma.user.update({
          where: { id: user.id },
          data: {
            loginAttempts: 0,
            lockedUntil: null,
          }
        })

        // Return user object (password NOT included)
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        }
      }
    }),

    // Google OAuth (optional - requires environment variables)
    ...(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET ? [
      GoogleProvider({
        clientId: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        authorization: {
          params: {
            prompt: "consent",
            access_type: "offline",
            response_type: "code"
          }
        }
      })
    ] : []),
  ],

  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id
        token.email = user.email
      }

      if (account) {
        token.accessToken = account.access_token
      }

      return token
    },

    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id as string
        session.user.email = token.email as string
      }
      return session
    },

    async redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) {
        return url
      }
      return `${baseUrl}/dashboard`
    },
  },

  // Production security settings
  ...(process.env.NODE_ENV === "production" && {
    cookies: {
      sessionToken: {
        name: `__Secure-next-auth.session-token`,
        options: {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          secure: true,
        },
      },
    },
  }),
}

