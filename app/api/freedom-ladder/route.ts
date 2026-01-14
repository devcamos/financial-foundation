import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import type { FreedomLadderProgress } from '@/lib/freedomLadder/types'
import { createInitialProgress } from '@/lib/freedomLadder/storage'

// GET /api/freedom-ladder - Get Freedom Ladder progress for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    let progressRecord = await prisma.freedomLadderProgress.findUnique({
      where: { userId },
    })

    // Create initial progress if it doesn't exist
    if (!progressRecord) {
      const initialProgress = createInitialProgress(0)
      progressRecord = await prisma.freedomLadderProgress.create({
        data: {
          userId,
          currentLevel: initialProgress.currentLevel,
          metaKeyScores: JSON.stringify(initialProgress.metaKeyScores),
          checklistItems: JSON.stringify(initialProgress.checklistItems),
          lastUpdated: initialProgress.lastUpdated ? new Date(initialProgress.lastUpdated) : null,
        },
      })
    }

    // Convert database record to FreedomLadderProgress interface
    const progress: FreedomLadderProgress = {
      currentLevel: progressRecord.currentLevel as 0 | 1 | 2 | 3,
      metaKeyScores: JSON.parse(progressRecord.metaKeyScores),
      checklistItems: JSON.parse(progressRecord.checklistItems),
      lastUpdated: progressRecord.lastUpdated?.toISOString(),
    }

    return NextResponse.json({ progress })
  } catch (error) {
    console.error('Error fetching freedom ladder progress:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/freedom-ladder - Update Freedom Ladder progress
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const progress: FreedomLadderProgress = body.progress

    if (!progress) {
      return NextResponse.json({ error: 'Progress data is required' }, { status: 400 })
    }

    const progressRecord = await prisma.freedomLadderProgress.upsert({
      where: { userId },
      update: {
        currentLevel: progress.currentLevel,
        metaKeyScores: JSON.stringify(progress.metaKeyScores),
        checklistItems: JSON.stringify(progress.checklistItems),
        lastUpdated: progress.lastUpdated ? new Date(progress.lastUpdated) : new Date(),
      },
      create: {
        userId,
        currentLevel: progress.currentLevel,
        metaKeyScores: JSON.stringify(progress.metaKeyScores),
        checklistItems: JSON.stringify(progress.checklistItems),
        lastUpdated: progress.lastUpdated ? new Date(progress.lastUpdated) : new Date(),
      },
    })

    // Convert back to FreedomLadderProgress interface
    const updatedProgress: FreedomLadderProgress = {
      currentLevel: progressRecord.currentLevel as 0 | 1 | 2 | 3,
      metaKeyScores: JSON.parse(progressRecord.metaKeyScores),
      checklistItems: JSON.parse(progressRecord.checklistItems),
      lastUpdated: progressRecord.lastUpdated?.toISOString(),
    }

    return NextResponse.json({ progress: updatedProgress })
  } catch (error) {
    console.error('Error updating freedom ladder progress:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

