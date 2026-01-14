import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/income - Get all income sources for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const income = await prisma.income.findMany({
      where: { userId: (session.user as any).id },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ income })
  } catch (error) {
    console.error('Error fetching income:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/income - Create a new income source
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { amount, source, frequency, taxStatus, description } = body

    if (!amount || !source) {
      return NextResponse.json(
        { error: 'Amount and source are required' },
        { status: 400 }
      )
    }

    const income = await prisma.income.create({
      data: {
        userId: (session.user as any).id,
        amount: parseFloat(amount),
        source,
        frequency: frequency || 'monthly',
        taxStatus: taxStatus || null,
        description: description || null,
      },
    })

    return NextResponse.json({ income }, { status: 201 })
  } catch (error) {
    console.error('Error creating income:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


