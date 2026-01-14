/**
 * Emergency Fund State Model
 * 
 * Single source of truth for Emergency Fund state.
 * All business logic operates on this model.
 * 
 * This represents financial runway, not savings goals.
 */

export type ContributionSource = 'salary' | 'bonus' | 'side_income' | 'windfall' | 'manual'

export type WithdrawalReason = 'job_loss' | 'medical' | 'emergency_repair' | 'family_crisis'

export type EmergencyFundStatus = 'unsafe' | 'stabilizing' | 'secure'

export interface Contribution {
  date: string // ISO date string
  amount: number
  source: ContributionSource
}

export interface Withdrawal {
  date: string // ISO date string
  amount: number
  reason: WithdrawalReason
}

export interface EmergencyFund {
  monthlySurvivalCost?: number // Required for calculations
  targetRunwayMonths: number // 1, 3, 6, 12, or 24 (progressive based on Freedom Ladder level)
  targetAmount: number // Derived: monthlySurvivalCost × targetRunwayMonths
  currentBalance: number
  contributionHistory: Contribution[]
  withdrawalHistory: Withdrawal[]
  currentRunwayMonths: number // Derived: currentBalance ÷ monthlySurvivalCost
  status: EmergencyFundStatus // Derived: calculated from runway
  notes?: string // User notes for tracking extras
  lastReviewedAt?: string // ISO date string
}

export const WITHDRAWAL_REASONS: Array<{ value: WithdrawalReason; label: string }> = [
  { value: 'job_loss', label: 'Job Loss' },
  { value: 'medical', label: 'Medical' },
  { value: 'emergency_repair', label: 'Emergency Repair' },
  { value: 'family_crisis', label: 'Family Crisis' },
]

export const CONTRIBUTION_SOURCES: Array<{ value: ContributionSource; label: string }> = [
  { value: 'salary', label: 'Salary' },
  { value: 'bonus', label: 'Bonus' },
  { value: 'side_income', label: 'Side Income' },
  { value: 'windfall', label: 'Windfall' },
  { value: 'manual', label: 'Manual' },
]

export const TARGET_RUNWAY_MONTHS_OPTIONS = [1, 3, 6] as const

/**
 * Get available runway options based on Freedom Ladder level
 * - Level 0-1: 1, 3 months
 * - Level 2: 1, 3, 6 months
 * - Level 3: 1, 3, 6, 12, 24 months
 */
export function getRunwayOptionsForLevel(level: number): number[] {
  if (level >= 3) {
    return [1, 3, 6, 12, 24]
  } else if (level >= 2) {
    return [1, 3, 6]
  } else {
    return [1, 3]
  }
}