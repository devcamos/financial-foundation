/**
 * Emergency Fund Persistence
 * 
 * Database-backed persistence via API endpoints.
 * Replaces localStorage for cross-device synchronization.
 */

import type { EmergencyFund } from './types'

/**
 * Load EmergencyFund from database via API
 */
export async function loadEmergencyFund(userId?: string): Promise<EmergencyFund | null> {
  if (!userId) {
    return null
  }

  try {
    const response = await fetch('/api/emergency-fund')
    if (!response.ok) {
      if (response.status === 401) {
        return null
      }
      throw new Error('Failed to load emergency fund')
    }

    const data = await response.json()
    return data.fund || null
  } catch (error) {
    console.error('Error loading emergency fund from API:', error)
    return null
  }
}

/**
 * Save EmergencyFund to database via API
 */
export async function saveEmergencyFund(fund: EmergencyFund, userId?: string): Promise<void> {
  if (!userId) {
    console.warn('Cannot save emergency fund: userId is required')
    return
  }

  try {
    const response = await fetch('/api/emergency-fund', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fund }),
    })

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized - please sign in')
      }
      const error = await response.json()
      throw new Error(error.error || 'Failed to save emergency fund')
    }
  } catch (error) {
    console.error('Error saving emergency fund to API:', error)
    throw error instanceof Error ? error : new Error('Failed to save emergency fund')
  }
}

/**
 * Clear EmergencyFund from database (not typically needed, but kept for API consistency)
 */
export async function clearEmergencyFund(userId?: string): Promise<void> {
  // This is a no-op for database storage - data is managed via API
  // If needed, could implement DELETE endpoint
  console.warn('clearEmergencyFund is not implemented for database storage')
}
