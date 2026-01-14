'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import type {
  EmergencyFund,
  ContributionSource,
  WithdrawalReason,
} from '@/lib/emergencyFund/types'
import {
  createInitialEmergencyFund,
  addContribution,
  addWithdrawal,
  updateSafetyAssumptions,
  updateTargetAmount,
  updateNotes,
  increaseRunway,
  calculateTargetAmount,
  calculateProgress,
  calculateCurrentRunwayMonths,
  deriveStatus,
} from '@/lib/emergencyFund/logic'
import {
  loadEmergencyFund,
  saveEmergencyFund,
} from '@/lib/emergencyFund/storage'
import {
  CONTRIBUTION_SOURCES,
  WITHDRAWAL_REASONS,
  TARGET_RUNWAY_MONTHS_OPTIONS,
  getRunwayOptionsForLevel,
} from '@/lib/emergencyFund/types'
import {
  loadFreedomLadderProgress,
} from '@/lib/freedomLadder/storage'
import type { FreedomLadderProgress } from '@/lib/freedomLadder/types'

export default function EmergencyFundPage() {
  const { data: session } = useSession()
  const userId = (session?.user as any)?.id
  const [fund, setFund] = useState<EmergencyFund | null>(null)
  const [loading, setLoading] = useState(true)
  const [freedomLadderProgress, setFreedomLadderProgress] = useState<FreedomLadderProgress | null>(null)

  // Setup form state
  const [monthlyCost, setMonthlyCost] = useState('')
  const [selectedTargetRunwayMonths, setSelectedTargetRunwayMonths] = useState<number>(1)

  // Review assumptions form state
  const [reviewMonthlyCost, setReviewMonthlyCost] = useState('')
  const [reviewTargetRunwayMonths, setReviewTargetRunwayMonths] = useState<number>(1)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [showReviewPreview, setShowReviewPreview] = useState(false)
  const [reviewConfirmation, setReviewConfirmation] = useState(false)

  // Edit target amount form state
  const [editTargetAmount, setEditTargetAmount] = useState('')
  const [showEditTargetForm, setShowEditTargetForm] = useState(false)
  const [showEditTargetPreview, setShowEditTargetPreview] = useState(false)
  const [editTargetConfirmation, setEditTargetConfirmation] = useState(false)

  // Notes state
  const [notes, setNotes] = useState('')
  const [showNotesEditor, setShowNotesEditor] = useState(false)

  // Contribution form state
  const [contributionAmount, setContributionAmount] = useState('')
  const [contributionSource, setContributionSource] = useState<ContributionSource>('manual')
  const [contributionDate, setContributionDate] = useState('')
  const [showContributionForm, setShowContributionForm] = useState(false)

  // Withdrawal form state
  const [withdrawalAmount, setWithdrawalAmount] = useState('')
  const [withdrawalReason, setWithdrawalReason] = useState<WithdrawalReason | ''>('')
  const [showWithdrawalForm, setShowWithdrawalForm] = useState(false)

  // Tooltip state
  const [tooltip, setTooltip] = useState<string | null>(null)

  // Increase runway form state
  const [increaseRunwayMonths, setIncreaseRunwayMonths] = useState<number>(6)
  const [showIncreaseRunwayForm, setShowIncreaseRunwayForm] = useState(false)
  const [showIncreaseRunwayPreview, setShowIncreaseRunwayPreview] = useState(false)
  const [increaseRunwayConfirmation, setIncreaseRunwayConfirmation] = useState(false)

  // Load fund and Freedom Ladder progress on mount and when userId changes
  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    const loadData = async () => {
      try {
        // Load both emergency fund and Freedom Ladder progress
        const [loadedFund, ladderProgress] = await Promise.all([
          loadEmergencyFund(userId),
          loadFreedomLadderProgress(userId)
        ])

        if (loadedFund) {
          setFund(loadedFund)
          if (loadedFund.notes) {
            setNotes(loadedFund.notes)
          }
        } else {
          setFund(createInitialEmergencyFund(1))
        }

        if (ladderProgress) {
          setFreedomLadderProgress(ladderProgress)
        }
      } catch (error) {
        console.error('Error loading data:', error)
        setFund(createInitialEmergencyFund(1))
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [userId])

  // Save fund whenever it changes (only if userId is available)
  useEffect(() => {
    if (fund && !loading && userId) {
      const saveFund = async () => {
        try {
          await saveEmergencyFund(fund, userId)
        } catch (error) {
          console.error('Error saving emergency fund:', error)
          alert('Failed to save emergency fund. Please try again.')
        }
      }
      saveFund()
    }
  }, [fund, loading, userId])

  // Close tooltip when clicking outside
  useEffect(() => {
    if (!tooltip) return

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('[data-tooltip-button]')) {
        setTooltip(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [tooltip])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!fund) {
    return null
  }

  // Setup flow: if monthlySurvivalCost is not set
  const needsSetup = fund.monthlySurvivalCost === undefined

  const handleSetup = (e: React.FormEvent) => {
    e.preventDefault()
    const cost = parseFloat(monthlyCost)
    if (isNaN(cost) || cost <= 0) {
      alert('Please enter a valid monthly survival cost')
      return
    }

    const updated = updateSafetyAssumptions(fund, cost, selectedTargetRunwayMonths)
    setFund(updated)
  }

  const handleReviewStart = () => {
    if (!fund.monthlySurvivalCost) return
    setReviewMonthlyCost(fund.monthlySurvivalCost.toString())
    setReviewTargetRunwayMonths(fund.targetRunwayMonths)
    setShowReviewForm(true)
    setShowReviewPreview(false)
    setReviewConfirmation(false)
  }

  const handleReviewPreview = (e: React.FormEvent) => {
    e.preventDefault()
    const cost = parseFloat(reviewMonthlyCost)
    if (isNaN(cost) || cost <= 0) {
      alert('Please enter a valid monthly survival cost')
      return
    }
    setShowReviewPreview(true)
  }

  const handleReviewSave = () => {
    if (!reviewConfirmation) {
      alert('Please confirm that you understand this does not change your saved amount')
      return
    }

    const cost = parseFloat(reviewMonthlyCost)
    if (isNaN(cost) || cost <= 0) {
      alert('Please enter a valid monthly survival cost')
      return
    }

    const updated = updateSafetyAssumptions(fund, cost, reviewTargetRunwayMonths)
    setFund(updated)
    setShowReviewForm(false)
    setShowReviewPreview(false)
    setReviewConfirmation(false)
  }

  const handleEditTargetStart = () => {
    if (!fund.monthlySurvivalCost) return
    setEditTargetAmount(fund.targetAmount.toString())
    setShowEditTargetForm(true)
    setShowEditTargetPreview(false)
    setEditTargetConfirmation(false)
  }

  const handleEditTargetPreview = (e: React.FormEvent) => {
    e.preventDefault()
    const target = parseFloat(editTargetAmount)
    if (isNaN(target) || target <= 0) {
      alert('Please enter a valid target amount')
      return
    }
    setShowEditTargetPreview(true)
  }

  const handleEditTargetSave = () => {
    if (!editTargetConfirmation) {
      alert('Please confirm that you understand how this affects your progress')
      return
    }

    const target = parseFloat(editTargetAmount)
    if (isNaN(target) || target <= 0) {
      alert('Please enter a valid target amount')
      return
    }

    try {
      const updated = updateTargetAmount(fund, target)
      setFund(updated)
      setShowEditTargetForm(false)
      setShowEditTargetPreview(false)
      setEditTargetConfirmation(false)
      setEditTargetAmount('')
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to update target amount')
    }
  }

  const handleNotesSave = () => {
    const updated = updateNotes(fund, notes)
    setFund(updated)
    setShowNotesEditor(false)
  }

  const handleIncreaseRunwayPreview = (e: React.FormEvent) => {
    e.preventDefault()
    if (increaseRunwayOptions.length === 0) {
      alert('No higher runway options available for your current level')
      return
    }
    setShowIncreaseRunwayPreview(true)
  }

  const handleIncreaseRunwaySave = () => {
    if (!increaseRunwayConfirmation) {
      alert('Please confirm that you want to increase your runway target')
      return
    }

    try {
      const updated = increaseRunway(fund, increaseRunwayMonths)
      setFund(updated)
      setShowIncreaseRunwayForm(false)
      setShowIncreaseRunwayPreview(false)
      setIncreaseRunwayConfirmation(false)
      alert(`Runway target increased to ${increaseRunwayMonths} months!`)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to increase runway')
    }
  }

  const handleContribution = (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseFloat(contributionAmount)
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid contribution amount')
      return
    }

    try {
      // Use provided date or default to current date
      const dateToUse = contributionDate 
        ? new Date(contributionDate).toISOString()
        : undefined
      
      const updated = addContribution(fund, amount, contributionSource, dateToUse)
      setFund(updated)
      setContributionAmount('')
      setContributionDate('')
      setShowContributionForm(false)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to add contribution')
    }
  }

  const handleWithdrawal = (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseFloat(withdrawalAmount)
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid withdrawal amount')
      return
    }

    if (!withdrawalReason) {
      alert('Please select a withdrawal reason')
      return
    }

    try {
      const updated = addWithdrawal(fund, amount, withdrawalReason as WithdrawalReason)
      setFund(updated)
      setWithdrawalAmount('')
      setWithdrawalReason('')
      setShowWithdrawalForm(false)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to process withdrawal')
    }
  }

  const progress = calculateProgress(fund.currentBalance, fund.targetAmount)
  const currentRunway = fund.monthlySurvivalCost 
    ? calculateCurrentRunwayMonths(fund.currentBalance, fund.monthlySurvivalCost)
    : 0
  const status = fund.monthlySurvivalCost
    ? deriveStatus(fund.currentBalance, fund.targetAmount, fund.monthlySurvivalCost, fund.targetRunwayMonths)
    : 'unsafe'

  // Get available runway options based on Freedom Ladder level
  const currentLevel = freedomLadderProgress?.currentLevel ?? 0
  const availableRunwayOptions = getRunwayOptionsForLevel(currentLevel)
  
  // Filter options to only show higher runways when increasing (must be greater than current)
  const increaseRunwayOptions = availableRunwayOptions.filter(months => months > fund.targetRunwayMonths)

  // Calculate preview values for review
  const previewTargetAmount = calculateTargetAmount(
    reviewMonthlyCost ? parseFloat(reviewMonthlyCost) : undefined,
    reviewTargetRunwayMonths
  )
  const previewRunway = reviewMonthlyCost && fund.monthlySurvivalCost
    ? calculateCurrentRunwayMonths(fund.currentBalance, parseFloat(reviewMonthlyCost))
    : currentRunway
  const previewStatus = reviewMonthlyCost && fund.monthlySurvivalCost
    ? deriveStatus(fund.currentBalance, previewTargetAmount, parseFloat(reviewMonthlyCost), reviewTargetRunwayMonths)
    : status

  // Calculate preview values for edit target amount
  const editTargetAmountNum = editTargetAmount ? parseFloat(editTargetAmount) : fund.targetAmount
  const previewEditProgress = fund.monthlySurvivalCost
    ? calculateProgress(fund.currentBalance, editTargetAmountNum)
    : 0
  const previewEditRunway = fund.monthlySurvivalCost
    ? calculateCurrentRunwayMonths(fund.currentBalance, fund.monthlySurvivalCost)
    : 0
  const previewEditStatus = fund.monthlySurvivalCost
    ? deriveStatus(fund.currentBalance, editTargetAmountNum, fund.monthlySurvivalCost, fund.targetRunwayMonths)
    : status

  const statusLabels = {
    unsafe: { label: 'Unsafe', color: 'bg-red-100 text-red-800' },
    stabilizing: { label: 'Stabilizing', color: 'bg-yellow-100 text-yellow-800' },
    secure: { label: 'Secure', color: 'bg-green-100 text-green-800' },
  }

  const statusInfo = statusLabels[status]

  const tooltips = {
    currentBalance: "The total amount currently saved in your emergency fund.",
    monthlyExpenses: "Your monthly survival cost—the minimum amount needed each month to cover essential expenses (rent, food, utilities, etc.). This is used to calculate your runway.",
    currentRunway: "How many months your current balance will last, calculated by dividing your balance by your monthly survival cost. This shows your financial runway—how long you could survive without income.",
    targetAmount: "Your target emergency fund goal. This is the amount you're aiming to save to achieve your target runway (financial safety period).",
    progressToTarget: "Percentage of progress toward your target amount. Calculated as: (Current Balance ÷ Target Amount) × 100",
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-sm text-gray-600 hover:text-gray-900 mb-4 inline-block"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Emergency Fund</h1>
          <p className="text-gray-600">
            Financial runway: how long your balance will last without income.
          </p>
        </div>

        {/* Setup Flow */}
        {needsSetup && (
          <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Setup Emergency Fund</h2>
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label htmlFor="monthlyCost" className="block text-sm font-medium text-gray-700 mb-2">
                  Monthly Survival Cost (£)
                </label>
                <input
                  type="number"
                  id="monthlyCost"
                  step="0.01"
                  min="0"
                  required
                  value={monthlyCost}
                  onChange={(e) => setMonthlyCost(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter your monthly minimum survival cost"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Your minimum monthly expenses to survive (rent, food, utilities, etc.)
                </p>
              </div>

              <div>
                <label htmlFor="targetRunwayMonths" className="block text-sm font-medium text-gray-700 mb-2">
                  Target Runway (months)
                </label>
                <select
                  id="targetRunwayMonths"
                  value={selectedTargetRunwayMonths}
                  onChange={(e) => setSelectedTargetRunwayMonths(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {availableRunwayOptions.map((months) => {
                    const monthlyCostNum = monthlyCost ? parseFloat(monthlyCost) : undefined
                    const calculated = calculateTargetAmount(monthlyCostNum, months)
                    return (
                      <option key={months} value={months}>
                        {months} {months === 1 ? 'month' : 'months'} (£{calculated.toFixed(2)})
                      </option>
                    )
                  })}
                </select>
                <p className="mt-1 text-sm text-gray-500">
                  Target amount: £{calculateTargetAmount(monthlyCost ? parseFloat(monthlyCost) : undefined, selectedTargetRunwayMonths).toFixed(2)}
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 text-white py-2 px-4 rounded-md hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                Save Setup
              </button>
            </form>
          </div>
        )}

        {/* Overview */}
        {!needsSetup && (
          <>
            <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Overview</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusInfo.color}`}>
                  {statusInfo.label}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <p className="text-sm text-gray-600">Current Balance</p>
                    <div className="relative">
                      <button
                        type="button"
                        data-tooltip-button
                        className="text-gray-400 hover:text-gray-600 focus:outline-none"
                        onMouseEnter={() => setTooltip('currentBalance')}
                        onMouseLeave={() => setTooltip(null)}
                        onClick={() => setTooltip(tooltip === 'currentBalance' ? null : 'currentBalance')}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </button>
                      {tooltip === 'currentBalance' && (
                        <div className="absolute z-10 w-64 p-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg bottom-full left-1/2 transform -translate-x-1/2 mb-2">
                          {tooltips.currentBalance}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-gray-900">£{fund.currentBalance.toFixed(2)}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <p className="text-sm text-gray-600">Monthly Expenses</p>
                    <div className="relative">
                      <button
                        type="button"
                        data-tooltip-button
                        className="text-gray-400 hover:text-gray-600 focus:outline-none"
                        onMouseEnter={() => setTooltip('monthlyExpenses')}
                        onMouseLeave={() => setTooltip(null)}
                        onClick={() => setTooltip(tooltip === 'monthlyExpenses' ? null : 'monthlyExpenses')}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </button>
                      {tooltip === 'monthlyExpenses' && (
                        <div className="absolute z-10 w-64 p-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg bottom-full left-1/2 transform -translate-x-1/2 mb-2">
                          {tooltips.monthlyExpenses}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-gray-900">£{fund.monthlySurvivalCost?.toFixed(2) || '0.00'}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <p className="text-sm text-gray-600">Current Runway</p>
                    <div className="relative">
                      <button
                        type="button"
                        data-tooltip-button
                        className="text-gray-400 hover:text-gray-600 focus:outline-none"
                        onMouseEnter={() => setTooltip('currentRunway')}
                        onMouseLeave={() => setTooltip(null)}
                        onClick={() => setTooltip(tooltip === 'currentRunway' ? null : 'currentRunway')}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </button>
                      {tooltip === 'currentRunway' && (
                        <div className="absolute z-10 w-64 p-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg bottom-full left-1/2 transform -translate-x-1/2 mb-2">
                          {tooltips.currentRunway}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-gray-900">{currentRunway.toFixed(1)} months</p>
                  <p className="text-xs text-gray-500 mt-1">Based on current balance</p>
                </div>
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <p className="text-sm text-gray-600">Target Amount</p>
                    <div className="relative">
                      <button
                        type="button"
                        data-tooltip-button
                        className="text-gray-400 hover:text-gray-600 focus:outline-none"
                        onMouseEnter={() => setTooltip('targetAmount')}
                        onMouseLeave={() => setTooltip(null)}
                        onClick={() => setTooltip(tooltip === 'targetAmount' ? null : 'targetAmount')}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </button>
                      {tooltip === 'targetAmount' && (
                        <div className="absolute z-10 w-64 p-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg bottom-full left-1/2 transform -translate-x-1/2 mb-2">
                          {tooltips.targetAmount}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-gray-900">£{fund.targetAmount.toFixed(2)}</p>
                  <p className="text-xs text-gray-500 mt-1">{fund.targetRunwayMonths} {fund.targetRunwayMonths === 1 ? 'month' : 'months'} runway</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
                  <div className="flex items-center gap-1">
                    <span>Progress to Target</span>
                    <div className="relative">
                      <button
                        type="button"
                        data-tooltip-button
                        className="text-gray-400 hover:text-gray-600 focus:outline-none"
                        onMouseEnter={() => setTooltip('progressToTarget')}
                        onMouseLeave={() => setTooltip(null)}
                        onClick={() => setTooltip(tooltip === 'progressToTarget' ? null : 'progressToTarget')}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </button>
                      {tooltip === 'progressToTarget' && (
                        <div className="absolute z-10 w-64 p-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg bottom-full left-1/2 transform -translate-x-1/2 mb-2">
                          {tooltips.progressToTarget}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      )}
                    </div>
                  </div>
                  <span>{progress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full transition-all ${
                      status === 'secure' ? 'bg-green-500' : status === 'stabilizing' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, progress)}%` }}
                  />
                </div>
              </div>

              {/* Foundation Complete */}
              {status === 'secure' && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <p className="text-green-800 font-semibold">
                      ✓ Foundation Complete - Your emergency fund is secure
                    </p>
                    {increaseRunwayOptions.length > 0 && (
                      <button
                        onClick={() => {
                          setShowIncreaseRunwayForm(true)
                          setIncreaseRunwayMonths(increaseRunwayOptions[0])
                          setShowContributionForm(false)
                          setShowWithdrawalForm(false)
                          setShowReviewForm(false)
                          setShowNotesEditor(false)
                          setShowEditTargetForm(false)
                        }}
                        className="ml-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 font-medium text-sm"
                      >
                        Increase Runway
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <button
                onClick={() => {
                  setShowContributionForm(!showContributionForm)
                  setShowWithdrawalForm(false)
                  setShowReviewForm(false)
                  setShowNotesEditor(false)
                  setShowEditTargetForm(false)
                }}
                className="bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 font-medium"
              >
                Add Contribution
              </button>
              <button
                onClick={() => {
                  setShowWithdrawalForm(!showWithdrawalForm)
                  setShowContributionForm(false)
                  setShowReviewForm(false)
                  setShowNotesEditor(false)
                  setShowEditTargetForm(false)
                }}
                className="bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 font-medium"
              >
                Record Withdrawal
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <button
                onClick={handleReviewStart}
                className="bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                Review Safety Assumptions
              </button>
              <button
                onClick={handleEditTargetStart}
                className="bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
              >
                Edit Target Amount
              </button>
              <button
                onClick={() => {
                  setShowNotesEditor(!showNotesEditor)
                  setShowContributionForm(false)
                  setShowWithdrawalForm(false)
                  setShowReviewForm(false)
                  setShowEditTargetForm(false)
                }}
                className="bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 font-medium"
              >
                {fund.notes ? 'Edit Notes' : 'Add Notes'}
              </button>
            </div>

              {/* Edit Target Amount Form */}
            {showEditTargetForm && (
              <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Edit Target Amount</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Set a custom target amount. This will recalculate your progress and status based on your current balance.
                </p>
                
                {!showEditTargetPreview ? (
                  <form onSubmit={handleEditTargetPreview} className="space-y-4">
                    <div>
                      <label htmlFor="editTargetAmount" className="block text-sm font-medium text-gray-700 mb-2">
                        Target Amount (£)
                      </label>
                      <input
                        type="number"
                        id="editTargetAmount"
                        step="0.01"
                        min="0.01"
                        required
                        value={editTargetAmount}
                        onChange={(e) => setEditTargetAmount(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Enter target amount"
                      />
                      <p className="mt-1 text-sm text-gray-500">
                        Current target: £{fund.targetAmount.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        Preview Impact
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowEditTargetForm(false)
                          setShowEditTargetPreview(false)
                          setEditTargetConfirmation(false)
                          setEditTargetAmount('')
                        }}
                        className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Impact of New Target Amount</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">New Target Amount:</span>
                          <span className="font-semibold text-gray-900">£{editTargetAmountNum.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Current Balance:</span>
                          <span className="font-semibold text-gray-900">£{fund.currentBalance.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">New Progress:</span>
                          <span className="font-semibold text-gray-900">{previewEditProgress.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Current Runway:</span>
                          <span className="font-semibold text-gray-900">{previewEditRunway.toFixed(1)} months</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">New Status:</span>
                          <span className={`font-semibold px-2 py-1 rounded ${statusLabels[previewEditStatus].color}`}>
                            {statusLabels[previewEditStatus].label}
                          </span>
                        </div>
                        <div className="pt-2 border-t border-purple-200">
                          <p className="text-xs text-gray-900">
                            <strong>Math:</strong> Progress = (£{fund.currentBalance.toFixed(2)} ÷ £{editTargetAmountNum.toFixed(2)}) × 100 = {previewEditProgress.toFixed(1)}%
                          </p>
                          <p className="text-xs text-gray-900 mt-1">
                            <strong>Runway:</strong> £{fund.currentBalance.toFixed(2)} ÷ £{fund.monthlySurvivalCost?.toFixed(2)} = {previewEditRunway.toFixed(1)} months
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          checked={editTargetConfirmation}
                          onChange={(e) => setEditTargetConfirmation(e.target.checked)}
                          className="mt-1"
                        />
                        <span className="text-sm text-gray-700">
                          I understand how this affects my progress and status calculations.
                        </span>
                      </label>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={handleEditTargetSave}
                        disabled={!editTargetConfirmation}
                        className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Save Target Amount
                      </button>
                      <button
                        onClick={() => {
                          setShowEditTargetPreview(false)
                          setEditTargetConfirmation(false)
                        }}
                        className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Review Safety Assumptions Form */}
            {showReviewForm && (
              <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Review Safety Assumptions</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Update your monthly survival cost and target runway. This recalculates your target amount and status, but does not change your saved balance.
                </p>
                
                {!showReviewPreview ? (
                  <form onSubmit={handleReviewPreview} className="space-y-4">
                    <div>
                      <label htmlFor="reviewMonthlyCost" className="block text-sm font-medium text-gray-700 mb-2">
                        Monthly Survival Cost (£)
                      </label>
                      <input
                        type="number"
                        id="reviewMonthlyCost"
                        step="0.01"
                        min="0"
                        required
                        value={reviewMonthlyCost}
                        onChange={(e) => setReviewMonthlyCost(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="reviewTargetRunwayMonths" className="block text-sm font-medium text-gray-700 mb-2">
                        Target Runway (months)
                      </label>
                      <select
                        id="reviewTargetRunwayMonths"
                        value={reviewTargetRunwayMonths}
                        onChange={(e) => setReviewTargetRunwayMonths(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {availableRunwayOptions.map((months) => {
                          const monthlyCostNum = reviewMonthlyCost ? parseFloat(reviewMonthlyCost) : undefined
                          const calculated = calculateTargetAmount(monthlyCostNum, months)
                          return (
                            <option key={months} value={months}>
                              {months} {months === 1 ? 'month' : 'months'} (£{calculated.toFixed(2)})
                            </option>
                          )
                        })}
                      </select>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        Preview Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowReviewForm(false)
                          setShowReviewPreview(false)
                          setReviewConfirmation(false)
                        }}
                        className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Preview of Changes</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">New Target Amount:</span>
                          <span className="font-semibold text-gray-900">£{previewTargetAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">New Runway:</span>
                          <span className="font-semibold text-gray-900">{previewRunway.toFixed(1)} months</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">New Status:</span>
                          <span className={`font-semibold px-2 py-1 rounded ${statusLabels[previewStatus].color}`}>
                            {statusLabels[previewStatus].label}
                          </span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-blue-200">
                          <span className="text-gray-600">Current Balance:</span>
                          <span className="font-semibold text-gray-900">£{fund.currentBalance.toFixed(2)}</span>
                        </div>
                        <p className="text-xs text-gray-900 mt-2">
                          Your saved balance remains unchanged.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          checked={reviewConfirmation}
                          onChange={(e) => setReviewConfirmation(e.target.checked)}
                          className="mt-1"
                        />
                        <span className="text-sm text-gray-700">
                          I understand this does not change how much I have saved.
                        </span>
                      </label>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={handleReviewSave}
                        disabled={!reviewConfirmation}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={() => {
                          setShowReviewPreview(false)
                          setReviewConfirmation(false)
                        }}
                        className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Notes Editor */}
            {showNotesEditor && (
              <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Notes</h3>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500"
                  placeholder="Add any notes or extras you want to track..."
                />
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={handleNotesSave}
                    className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Save Notes
                  </button>
                  <button
                    onClick={() => {
                      setShowNotesEditor(false)
                      setNotes(fund.notes || '')
                    }}
                    className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Contribution Form */}
            {showContributionForm && (
              <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Add Contribution</h3>
                <form onSubmit={handleContribution} className="space-y-4">
                  <div>
                    <label htmlFor="contributionAmount" className="block text-sm font-medium text-gray-700 mb-2">
                      Amount (£)
                    </label>
                    <input
                      type="number"
                      id="contributionAmount"
                      step="0.01"
                      min="0.01"
                      required
                      value={contributionAmount}
                      onChange={(e) => setContributionAmount(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label htmlFor="contributionSource" className="block text-sm font-medium text-gray-700 mb-2">
                      Source
                    </label>
                    <select
                      id="contributionSource"
                      value={contributionSource}
                      onChange={(e) => setContributionSource(e.target.value as ContributionSource)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      {CONTRIBUTION_SOURCES.map((source) => (
                        <option key={source.value} value={source.value}>
                          {source.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contributionDate" className="block text-sm font-medium text-gray-700 mb-2">
                      Date (optional)
                    </label>
                    <input
                      type="date"
                      id="contributionDate"
                      value={contributionDate}
                      onChange={(e) => setContributionDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      Leave empty to use today's date
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      Add Contribution
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowContributionForm(false)
                        setContributionAmount('')
                        setContributionDate('')
                      }}
                      className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Withdrawal Form */}
            {showWithdrawalForm && (
              <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Record Withdrawal</h3>
                <form onSubmit={handleWithdrawal} className="space-y-4">
                  <div>
                    <label htmlFor="withdrawalAmount" className="block text-sm font-medium text-gray-700 mb-2">
                      Amount (£)
                    </label>
                    <input
                      type="number"
                      id="withdrawalAmount"
                      step="0.01"
                      min="0.01"
                      max={fund.currentBalance}
                      required
                      value={withdrawalAmount}
                      onChange={(e) => setWithdrawalAmount(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      placeholder="0.00"
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      Available: £{fund.currentBalance.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="withdrawalReason" className="block text-sm font-medium text-gray-700 mb-2">
                      Reason <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="withdrawalReason"
                      value={withdrawalReason}
                      onChange={(e) => setWithdrawalReason(e.target.value as WithdrawalReason)}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="">Select a reason</option>
                      {WITHDRAWAL_REASONS.map((reason) => (
                        <option key={reason.value} value={reason.value}>
                          {reason.label}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-sm text-gray-500">
                      Withdrawals require a valid reason from the list above
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      Record Withdrawal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowWithdrawalForm(false)
                        setWithdrawalAmount('')
                        setWithdrawalReason('')
                      }}
                      className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Increase Runway Form */}
            {showIncreaseRunwayForm && (
              <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Increase Runway</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Congratulations on reaching your goal! You can now set a higher runway target to continue building your financial security.
                </p>
                
                {!showIncreaseRunwayPreview ? (
                  <form onSubmit={handleIncreaseRunwayPreview} className="space-y-4">
                    <div>
                      <label htmlFor="increaseRunwayMonths" className="block text-sm font-medium text-gray-700 mb-2">
                        New Target Runway (months)
                      </label>
                      <select
                        id="increaseRunwayMonths"
                        value={increaseRunwayMonths}
                        onChange={(e) => setIncreaseRunwayMonths(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        {increaseRunwayOptions.map((months) => {
                          const monthlyCostNum = fund.monthlySurvivalCost
                          const calculated = monthlyCostNum ? calculateTargetAmount(monthlyCostNum, months) : 0
                          return (
                            <option key={months} value={months}>
                              {months} {months === 1 ? 'month' : 'months'} (£{calculated.toFixed(2)})
                            </option>
                          )
                        })}
                      </select>
                      <p className="mt-1 text-sm text-gray-500">
                        New target amount: £{fund.monthlySurvivalCost ? calculateTargetAmount(fund.monthlySurvivalCost, increaseRunwayMonths).toFixed(2) : '0.00'}
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        Preview Change
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowIncreaseRunwayForm(false)
                          setShowIncreaseRunwayPreview(false)
                          setIncreaseRunwayConfirmation(false)
                        }}
                        className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-semibold text-blue-900 mb-2">Preview Changes</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Current Target:</span>
                          <span className="font-semibold text-gray-900">{fund.targetRunwayMonths} months (£{fund.targetAmount.toFixed(2)})</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">New Target:</span>
                          <span className="font-semibold text-green-700">{increaseRunwayMonths} months (£{fund.monthlySurvivalCost ? calculateTargetAmount(fund.monthlySurvivalCost, increaseRunwayMonths).toFixed(2) : '0.00'})</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Current Balance:</span>
                          <span className="font-semibold text-gray-900">£{fund.currentBalance.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">New Progress:</span>
                          <span className="font-semibold text-gray-900">
                            {fund.monthlySurvivalCost ? calculateProgress(fund.currentBalance, calculateTargetAmount(fund.monthlySurvivalCost, increaseRunwayMonths)).toFixed(1) : '0'}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="increaseRunwayConfirmation"
                        checked={increaseRunwayConfirmation}
                        onChange={(e) => setIncreaseRunwayConfirmation(e.target.checked)}
                        className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                      />
                      <label htmlFor="increaseRunwayConfirmation" className="text-sm text-gray-700">
                        I understand this will set a new, higher target for my emergency fund
                      </label>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={handleIncreaseRunwaySave}
                        disabled={!increaseRunwayConfirmation}
                        className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                      >
                        Increase Runway
                      </button>
                      <button
                        onClick={() => {
                          setShowIncreaseRunwayPreview(false)
                          setIncreaseRunwayConfirmation(false)
                        }}
                        className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* History */}
            <div className="bg-white shadow-lg rounded-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">History</h3>
              
              {/* Contributions */}
              {fund.contributionHistory.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Contributions</h4>
                  <div className="space-y-2">
                    {[...fund.contributionHistory].reverse().map((contribution, index) => {
                      const sourceLabel = CONTRIBUTION_SOURCES.find(s => s.value === contribution.source)?.label
                      const displayText = contribution.source === 'manual' 
                        ? `+£${contribution.amount.toFixed(2)}`
                        : `+£${contribution.amount.toFixed(2)} from ${sourceLabel}`
                      
                      return (
                        <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">
                              {displayText}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(contribution.date).toLocaleDateString('en-GB', { 
                                day: 'numeric', 
                                month: 'short', 
                                year: 'numeric' 
                              })}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Withdrawals */}
              {fund.withdrawalHistory.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Withdrawals</h4>
                  <div className="space-y-2">
                    {[...fund.withdrawalHistory].reverse().map((withdrawal, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            -£{withdrawal.amount.toFixed(2)} for {WITHDRAWAL_REASONS.find(r => r.value === withdrawal.reason)?.label}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(withdrawal.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {fund.contributionHistory.length === 0 && fund.withdrawalHistory.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  No transactions yet. Start by adding a contribution.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
