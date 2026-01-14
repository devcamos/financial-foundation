/**
 * Freedom Ladder Progress Persistence
 * 
 * Database-backed persistence via API endpoints.
 * Replaces localStorage for cross-device synchronization.
 */

import type { FreedomLadderProgress } from './types'

/**
 * Load FreedomLadderProgress from database via API
 */
export async function loadFreedomLadderProgress(userId?: string): Promise<FreedomLadderProgress | null> {
  if (!userId) {
    return null
  }

  try {
    const response = await fetch('/api/freedom-ladder')
    if (!response.ok) {
      if (response.status === 401) {
        return null
      }
      throw new Error('Failed to load freedom ladder progress')
    }

    const data = await response.json()
    return data.progress || null
  } catch (error) {
    console.error('Error loading freedom ladder progress from API:', error)
    return null
  }
}

/**
 * Save FreedomLadderProgress to database via API
 */
export async function saveFreedomLadderProgress(progress: FreedomLadderProgress, userId?: string): Promise<void> {
  if (!userId) {
    console.warn('Cannot save freedom ladder progress: userId is required')
    return
  }

  try {
    const response = await fetch('/api/freedom-ladder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress }),
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized - please sign in')
      }
      const error = await response.json()
      throw new Error(error.error || 'Failed to save freedom ladder progress')
    }
  } catch (error) {
    console.error('Error saving freedom ladder progress to API:', error)
    throw error instanceof Error ? error : new Error('Failed to save freedom ladder progress')
  }
}

/**
 * Clear FreedomLadderProgress from database (not typically needed, but kept for API consistency)
 */
export async function clearFreedomLadderProgress(userId?: string): Promise<void> {
  // This is a no-op for database storage - data is managed via API
  // If needed, could implement DELETE endpoint
  console.warn('clearFreedomLadderProgress is not implemented for database storage')
}

/**
 * Create initial Freedom Ladder progress
 */
export function createInitialProgress(level: number = 0): FreedomLadderProgress {
  return {
    currentLevel: level as 0 | 1 | 2 | 3,
    metaKeyScores: {
      raisingCapital: 1,
      expandingClarity: 1,
      deepeningAlignment: 1,
      strengtheningResilience: 1,
      acceleratingInfluence: 1,
      compoundingLearning: 1,
      designingLeverage: 1,
    },
    checklistItems: {}, // All items start unchecked
  }
}
