import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth-utils'
import { z } from 'zod'

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validatedData = registerSchema.parse(body)
    const { name, email, password } = validatedData

    // Check if user already exists
    let existingUser
    try {
      existingUser = await prisma.user.findUnique({
        where: { email },
      })
    } catch (dbError) {
      console.error('Database error checking existing user:', dbError)
      return NextResponse.json(
        { error: 'Database connection error. Please try again later.' },
        { status: 500 }
      )
    }

    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in instead.' },
        { status: 409 } // 409 Conflict is more appropriate for duplicate resources
      )
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create user
    let user
    try {
      user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          emailVerified: new Date(), // Auto-verify for now
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      })
    } catch (dbError) {
      console.error('Database error creating user:', dbError)
      console.error('Error details:', {
        message: dbError instanceof Error ? dbError.message : String(dbError),
        stack: dbError instanceof Error ? dbError.stack : undefined,
        name: dbError instanceof Error ? dbError.name : undefined
      })
      
      // Check for specific database errors
      if (dbError instanceof Error) {
        // Check if it's a unique constraint violation (duplicate email)
        if (dbError.message.includes('Unique constraint') || dbError.message.includes('UNIQUE constraint')) {
          return NextResponse.json(
            { error: 'An account with this email already exists. Please sign in instead.' },
            { status: 409 }
          )
        }
        
        // Check for connection errors
        if (dbError.message.includes('connection') || 
            dbError.message.includes('database') ||
            dbError.message.includes('ECONNREFUSED') ||
            dbError.message.includes('ENOENT') ||
            dbError.message.includes('SQLITE')) {
          return NextResponse.json(
            { error: 'Database connection error. Please try again later.' },
            { status: 500 }
          )
        }
      }
      
      // Generic database error
      return NextResponse.json(
        { error: 'Database connection error. Please try again later.' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { message: 'User created successfully', user },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    }

    // Log full error details for debugging
    console.error('Registration error:', error)
    
    // Return more detailed error in development
    const errorMessage = error instanceof Error 
      ? error.message 
      : 'Internal server error'
    
    const errorDetails = process.env.NODE_ENV === 'development'
      ? { error: errorMessage, stack: error instanceof Error ? error.stack : undefined }
      : { error: 'Internal server error' }
    
    return NextResponse.json(
      errorDetails,
      { status: 500 }
    )
  }
}

