import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import type { EmergencyFund, Contribution, Withdrawal } from '@/lib/emergencyFund/types'
import { createInitialEmergencyFund } from '@/lib/emergencyFund/logic'

// GET /api/emergency-fund - Get emergency fund for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    let emergencyFundRecord = await prisma.emergencyFund.findUnique({
      where: { userId },
    })

    // Create initial emergency fund if it doesn't exist
    if (!emergencyFundRecord) {
      const initialFund = createInitialEmergencyFund(1)
      emergencyFundRecord = await prisma.emergencyFund.create({
        data: {
          userId,
          monthlySurvivalCost: initialFund.monthlySurvivalCost ?? null,
          targetRunwayMonths: initialFund.targetRunwayMonths,
          targetAmount: initialFund.targetAmount,
          currentBalance: initialFund.currentBalance,
          contributionHistory: JSON.stringify(initialFund.contributionHistory),
          withdrawalHistory: JSON.stringify(initialFund.withdrawalHistory),
          currentRunwayMonths: initialFund.currentRunwayMonths,
          status: initialFund.status,
          notes: initialFund.notes ?? null,
          lastReviewedAt: initialFund.lastReviewedAt ? new Date(initialFund.lastReviewedAt) : null,
        },
      })
    }

    // Convert database record to EmergencyFund interface
    let contributionHistory: Contribution[] = []
    let withdrawalHistory: Withdrawal[] = []
    
    try {
      contributionHistory = JSON.parse(emergencyFundRecord.contributionHistory || '[]') as Contribution[]
    } catch (e) {
      console.error('Error parsing contributionHistory:', e)
      contributionHistory = []
    }
    
    try {
      withdrawalHistory = JSON.parse(emergencyFundRecord.withdrawalHistory || '[]') as Withdrawal[]
    } catch (e) {
      console.error('Error parsing withdrawalHistory:', e)
      withdrawalHistory = []
    }
    
    const fund: EmergencyFund = {
      monthlySurvivalCost: emergencyFundRecord.monthlySurvivalCost ?? undefined,
      targetRunwayMonths: emergencyFundRecord.targetRunwayMonths,
      targetAmount: emergencyFundRecord.targetAmount,
      currentBalance: emergencyFundRecord.currentBalance,
      contributionHistory,
      withdrawalHistory,
      currentRunwayMonths: emergencyFundRecord.currentRunwayMonths,
      status: emergencyFundRecord.status as 'unsafe' | 'stabilizing' | 'secure',
      notes: emergencyFundRecord.notes ?? undefined,
      lastReviewedAt: emergencyFundRecord.lastReviewedAt?.toISOString(),
    }

    return NextResponse.json({ fund })
  } catch (error) {
    console.error('Error fetching emergency fund:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/emergency-fund - Update emergency fund
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const fund: EmergencyFund = body.fund

    if (!fund) {
      return NextResponse.json({ error: 'Fund data is required' }, { status: 400 })
    }

    const emergencyFundRecord = await prisma.emergencyFund.upsert({
      where: { userId },
      update: {
        monthlySurvivalCost: fund.monthlySurvivalCost ?? null,
        targetRunwayMonths: fund.targetRunwayMonths,
        targetAmount: fund.targetAmount,
        currentBalance: fund.currentBalance,
        contributionHistory: JSON.stringify(fund.contributionHistory),
        withdrawalHistory: JSON.stringify(fund.withdrawalHistory),
        currentRunwayMonths: fund.currentRunwayMonths,
        status: fund.status,
        notes: fund.notes ?? null,
        lastReviewedAt: fund.lastReviewedAt ? new Date(fund.lastReviewedAt) : null,
      },
      create: {
        userId,
        monthlySurvivalCost: fund.monthlySurvivalCost ?? null,
        targetRunwayMonths: fund.targetRunwayMonths,
        targetAmount: fund.targetAmount,
        currentBalance: fund.currentBalance,
        contributionHistory: JSON.stringify(fund.contributionHistory),
        withdrawalHistory: JSON.stringify(fund.withdrawalHistory),
        currentRunwayMonths: fund.currentRunwayMonths,
        status: fund.status,
        notes: fund.notes ?? null,
        lastReviewedAt: fund.lastReviewedAt ? new Date(fund.lastReviewedAt) : null,
      },
    })

    // Convert back to EmergencyFund interface
    let updatedContributionHistory: Contribution[] = []
    let updatedWithdrawalHistory: Withdrawal[] = []
    
    try {
      updatedContributionHistory = JSON.parse(emergencyFundRecord.contributionHistory || '[]') as Contribution[]
    } catch (e) {
      console.error('Error parsing contributionHistory in POST:', e)
      updatedContributionHistory = []
    }
    
    try {
      updatedWithdrawalHistory = JSON.parse(emergencyFundRecord.withdrawalHistory || '[]') as Withdrawal[]
    } catch (e) {
      console.error('Error parsing withdrawalHistory in POST:', e)
      updatedWithdrawalHistory = []
    }
    
    const updatedFund: EmergencyFund = {
      monthlySurvivalCost: emergencyFundRecord.monthlySurvivalCost ?? undefined,
      targetRunwayMonths: emergencyFundRecord.targetRunwayMonths,
      targetAmount: emergencyFundRecord.targetAmount,
      currentBalance: emergencyFundRecord.currentBalance,
      contributionHistory: updatedContributionHistory,
      withdrawalHistory: updatedWithdrawalHistory,
      currentRunwayMonths: emergencyFundRecord.currentRunwayMonths,
      status: emergencyFundRecord.status as 'unsafe' | 'stabilizing' | 'secure',
      notes: emergencyFundRecord.notes ?? undefined,
      lastReviewedAt: emergencyFundRecord.lastReviewedAt?.toISOString(),
    }

    return NextResponse.json({ fund: updatedFund })
  } catch (error) {
    console.error('Error updating emergency fund:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
