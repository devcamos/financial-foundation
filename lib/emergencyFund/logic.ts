/**
 * Emergency Fund Business Logic
 * 
 * Pure functions that operate on EmergencyFund state.
 * No UI concerns, no side effects.
 */

import type {
  EmergencyFund,
  EmergencyFundStatus,
  Contribution,
  Withdrawal,
  ContributionSource,
  WithdrawalReason,
} from './types'

/**
 * Calculate target amount from monthly survival cost and target runway months
 */
export function calculateTargetAmount(
  monthlySurvivalCost: number | undefined,
  targetRunwayMonths: number
): number {
  if (!monthlySurvivalCost || monthlySurvivalCost <= 0) {
    return 1000 // Default starter goal
  }
  return monthlySurvivalCost * targetRunwayMonths
}

/**
 * Calculate current runway months (how long balance will last)
 */
export function calculateCurrentRunwayMonths(
  currentBalance: number,
  monthlySurvivalCost: number | undefined
): number {
  if (!monthlySurvivalCost || monthlySurvivalCost <= 0) {
    return 0
  }
  return currentBalance / monthlySurvivalCost
}

/**
 * Calculate progress percentage (0-100) based on target amount
 */
export function calculateProgress(currentBalance: number, targetAmount: number): number {
  if (targetAmount === 0) return 0
  const progress = (currentBalance / targetAmount) * 100
  return Math.min(100, Math.max(0, progress))
}

/**
 * Derive status from runway and progress
 * - Unsafe: < 1 month runway OR < 30% of target runway
 * - Stabilizing: between 30% and 79% of target runway
 * - Secure: ≥ 100% of target runway
 */
export function deriveStatus(
  currentBalance: number,
  targetAmount: number,
  monthlySurvivalCost: number | undefined,
  targetRunwayMonths: number
): EmergencyFundStatus {
  if (!monthlySurvivalCost || monthlySurvivalCost <= 0) {
    return 'unsafe'
  }

  const currentRunway = calculateCurrentRunwayMonths(currentBalance, monthlySurvivalCost)
  const progress = calculateProgress(currentBalance, targetAmount)

  // Unsafe if less than 1 month runway OR less than 30% of target
  if (currentRunway < 1 || progress < 30) {
    return 'unsafe'
  } else if (progress < 100) {
    return 'stabilizing'
  } else {
    return 'secure' // ≥ 100% of target runway
  }
}

/**
 * Create initial EmergencyFund state
 */
export function createInitialEmergencyFund(targetRunwayMonths: number = 1): EmergencyFund {
  return {
    targetRunwayMonths,
    targetAmount: 1000, // Default until monthlySurvivalCost is set
    currentBalance: 0,
    contributionHistory: [],
    withdrawalHistory: [],
    currentRunwayMonths: 0,
    status: 'unsafe',
  }
}

/**
 * Add contribution to emergency fund
 */
export function addContribution(
  fund: EmergencyFund,
  amount: number,
  source: ContributionSource,
  date?: string // Optional date string (ISO format), defaults to current date
): EmergencyFund {
  if (amount <= 0) {
    throw new Error('Contribution amount must be positive')
  }

  if (!fund.monthlySurvivalCost) {
    throw new Error('Monthly survival cost must be set before adding contributions')
  }

  const contribution: Contribution = {
    date: date || new Date().toISOString(),
    amount,
    source,
  }

  const newBalance = fund.currentBalance + amount
  const currentRunway = calculateCurrentRunwayMonths(newBalance, fund.monthlySurvivalCost)
  const newStatus = deriveStatus(newBalance, fund.targetAmount, fund.monthlySurvivalCost, fund.targetRunwayMonths)

  return {
    ...fund,
    currentBalance: newBalance,
    contributionHistory: [...fund.contributionHistory, contribution],
    currentRunwayMonths: currentRunway,
    status: newStatus,
    lastReviewedAt: new Date().toISOString(),
  }
}

/**
 * Add withdrawal from emergency fund
 */
export function addWithdrawal(
  fund: EmergencyFund,
  amount: number,
  reason: WithdrawalReason
): EmergencyFund {
  if (amount <= 0) {
    throw new Error('Withdrawal amount must be positive')
  }

  if (fund.currentBalance < amount) {
    throw new Error('Insufficient balance for withdrawal')
  }

  if (!fund.monthlySurvivalCost) {
    throw new Error('Monthly survival cost must be set before processing withdrawals')
  }

  const withdrawal: Withdrawal = {
    date: new Date().toISOString(),
    amount,
    reason,
  }

  const newBalance = fund.currentBalance - amount
  const currentRunway = calculateCurrentRunwayMonths(newBalance, fund.monthlySurvivalCost)
  const newStatus = deriveStatus(newBalance, fund.targetAmount, fund.monthlySurvivalCost, fund.targetRunwayMonths)

  return {
    ...fund,
    currentBalance: newBalance,
    withdrawalHistory: [...fund.withdrawalHistory, withdrawal],
    currentRunwayMonths: currentRunway,
    status: newStatus,
    lastReviewedAt: new Date().toISOString(),
  }
}

/**
 * Update monthly survival cost and recalculate target and runway
 */
export function updateMonthlySurvivalCost(
  fund: EmergencyFund,
  monthlySurvivalCost: number
): EmergencyFund {
  if (monthlySurvivalCost <= 0) {
    throw new Error('Monthly survival cost must be positive')
  }

  const targetAmount = calculateTargetAmount(monthlySurvivalCost, fund.targetRunwayMonths)
  const currentRunway = calculateCurrentRunwayMonths(fund.currentBalance, monthlySurvivalCost)
  const status = deriveStatus(fund.currentBalance, targetAmount, monthlySurvivalCost, fund.targetRunwayMonths)

  return {
    ...fund,
    monthlySurvivalCost,
    targetAmount,
    currentRunwayMonths: currentRunway,
    status,
    lastReviewedAt: new Date().toISOString(),
  }
}

/**
 * Update target runway months and recalculate target
 * Supports progressive runway options: 1, 3, 6, 12, 24 months
 */
export function updateTargetRunwayMonths(
  fund: EmergencyFund,
  targetRunwayMonths: number
): EmergencyFund {
  const validOptions = [1, 3, 6, 12, 24]
  if (!validOptions.includes(targetRunwayMonths)) {
    throw new Error('Target runway months must be 1, 3, 6, 12, or 24')
  }

  if (!fund.monthlySurvivalCost) {
    throw new Error('Monthly survival cost must be set before updating target runway months')
  }

  const targetAmount = calculateTargetAmount(fund.monthlySurvivalCost, targetRunwayMonths)
  const status = deriveStatus(fund.currentBalance, targetAmount, fund.monthlySurvivalCost, targetRunwayMonths)

  return {
    ...fund,
    targetRunwayMonths,
    targetAmount,
    status,
    lastReviewedAt: new Date().toISOString(),
  }
}

/**
 * Update both monthly survival cost and target runway months
 * Used for the "Review safety assumptions" flow
 * Supports progressive runway options: 1, 3, 6, 12, 24 months
 */
export function updateSafetyAssumptions(
  fund: EmergencyFund,
  monthlySurvivalCost: number,
  targetRunwayMonths: number
): EmergencyFund {
  if (monthlySurvivalCost <= 0) {
    throw new Error('Monthly survival cost must be positive')
  }

  const validOptions = [1, 3, 6, 12, 24]
  if (!validOptions.includes(targetRunwayMonths)) {
    throw new Error('Target runway months must be 1, 3, 6, 12, or 24')
  }

  const targetAmount = calculateTargetAmount(monthlySurvivalCost, targetRunwayMonths)
  const currentRunway = calculateCurrentRunwayMonths(fund.currentBalance, monthlySurvivalCost)
  const status = deriveStatus(fund.currentBalance, targetAmount, monthlySurvivalCost, targetRunwayMonths)

  return {
    ...fund,
    monthlySurvivalCost,
    targetRunwayMonths,
    targetAmount,
    currentRunwayMonths: currentRunway,
    status,
    lastReviewedAt: new Date().toISOString(),
  }
}

/**
 * Increase runway when goal is reached (status = 'secure')
 * This allows users to set a new, higher target after achieving their current goal
 */
export function increaseRunway(
  fund: EmergencyFund,
  newTargetRunwayMonths: number
): EmergencyFund {
  if (fund.status !== 'secure') {
    throw new Error('Can only increase runway when current goal is achieved (status = secure)')
  }

  if (!fund.monthlySurvivalCost) {
    throw new Error('Monthly survival cost must be set before increasing runway')
  }

  if (newTargetRunwayMonths <= fund.targetRunwayMonths) {
    throw new Error('New runway target must be greater than current target')
  }

  const validOptions = [1, 3, 6, 12, 24]
  if (!validOptions.includes(newTargetRunwayMonths)) {
    throw new Error('Target runway months must be 1, 3, 6, 12, or 24')
  }

  const targetAmount = calculateTargetAmount(fund.monthlySurvivalCost, newTargetRunwayMonths)
  const status = deriveStatus(fund.currentBalance, targetAmount, fund.monthlySurvivalCost, newTargetRunwayMonths)

  return {
    ...fund,
    targetRunwayMonths: newTargetRunwayMonths,
    targetAmount,
    status,
    lastReviewedAt: new Date().toISOString(),
  }
}

/**
 * Update target amount directly
 * This allows users to set a custom target amount
 */
export function updateTargetAmount(
  fund: EmergencyFund,
  targetAmount: number
): EmergencyFund {
  if (targetAmount <= 0) {
    throw new Error('Target amount must be positive')
  }

  if (!fund.monthlySurvivalCost) {
    throw new Error('Monthly survival cost must be set before updating target amount')
  }

  const currentRunway = calculateCurrentRunwayMonths(fund.currentBalance, fund.monthlySurvivalCost)
  const status = deriveStatus(fund.currentBalance, targetAmount, fund.monthlySurvivalCost, fund.targetRunwayMonths)

  return {
    ...fund,
    targetAmount,
    currentRunwayMonths: currentRunway,
    status,
    lastReviewedAt: new Date().toISOString(),
  }
}

/**
 * Update notes
 */
export function updateNotes(fund: EmergencyFund, notes: string): EmergencyFund {
  return {
    ...fund,
    notes,
  }
}

