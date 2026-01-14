'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Expense {
  id: string
  amount: number
  category: string
  date: string
}

export default function BurnRatePage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [monthlySurvivalCost, setMonthlySurvivalCost] = useState<string>('')
  const [customAmount, setCustomAmount] = useState<string>('')
  const [useCustom, setUseCustom] = useState(false)

  // Load expenses on mount
  useEffect(() => {
    loadExpenses()
  }, [])

  const loadExpenses = async () => {
    try {
      const response = await fetch('/api/expenses')
      if (response.ok) {
        const data = await response.json()
        setExpenses(data.expenses || [])
        calculateFromExpenses(data.expenses || [])
      }
    } catch (error) {
      console.error('Error loading expenses:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateFromExpenses = (expensesList: Expense[]) => {
    if (expensesList.length === 0) {
      setMonthlySurvivalCost('')
      return
    }

    // Get last 30 days of expenses
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const recentExpenses = expensesList.filter((exp) => {
      const expDate = new Date(exp.date)
      return expDate >= thirtyDaysAgo
    })

    if (recentExpenses.length === 0) {
      // If no recent expenses, calculate from all expenses
      const total = expensesList.reduce((sum, exp) => sum + exp.amount, 0)
      const daysDiff = Math.max(1, Math.floor(
        (new Date().getTime() - new Date(expensesList[expensesList.length - 1].date).getTime()) /
        (1000 * 60 * 60 * 24)
      ))
      const monthly = (total / daysDiff) * 30
      setMonthlySurvivalCost(monthly.toFixed(2))
    } else {
      const total = recentExpenses.reduce((sum, exp) => sum + exp.amount, 0)
      setMonthlySurvivalCost(total.toFixed(2))
    }
  }

  const currentMonthlyCost = useCustom
    ? (customAmount ? parseFloat(customAmount) : 0)
    : (monthlySurvivalCost ? parseFloat(monthlySurvivalCost) : 0)

  // Calculate runway (this would ideally link to emergency fund balance)
  // For now, we'll show a placeholder or let user input current balance
  const [currentBalance, setCurrentBalance] = useState<string>('')
  const runwayMonths = currentBalance && currentMonthlyCost > 0
    ? parseFloat(currentBalance) / currentMonthlyCost
    : 0

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-lg">Loading...</div>
      </div>
    )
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Know Your Burn Rate</h1>
          <p className="text-gray-600">
            Calculate your monthly minimum survival cost. Understand how long your money will last.
          </p>
        </div>

        {/* Monthly Survival Cost */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Monthly Survival Cost</h2>
          
          <div className="space-y-4">
            {expenses.length > 0 && !useCustom && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800 mb-2">
                  <strong>Calculated from your expenses:</strong> £{monthlySurvivalCost}
                </p>
                <p className="text-xs text-blue-600">
                  Based on your last 30 days of expenses. You can override this with a custom amount below.
                </p>
              </div>
            )}

            <div className="flex items-center mb-4">
              <input
                type="checkbox"
                id="useCustom"
                checked={useCustom}
                onChange={(e) => setUseCustom(e.target.checked)}
                className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
              />
              <label htmlFor="useCustom" className="ml-2 text-sm text-gray-700">
                Use custom monthly survival cost
              </label>
            </div>

            {useCustom && (
              <div>
                <label htmlFor="customAmount" className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Monthly Survival Cost (£)
                </label>
                <input
                  type="number"
                  id="customAmount"
                  step="0.01"
                  min="0"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Enter your monthly minimum survival cost"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Your minimum monthly expenses to survive (rent, food, utilities, etc.)
                </p>
              </div>
            )}

            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Monthly Survival Cost</span>
                <span className="text-2xl font-bold text-gray-900">
                  £{currentMonthlyCost.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Runway Calculator */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Calculate Runway</h2>
          <p className="text-sm text-gray-600 mb-4">
            Enter your current savings balance to see how long you can survive without income.
          </p>

          <div className="space-y-4">
            <div>
              <label htmlFor="currentBalance" className="block text-sm font-medium text-gray-700 mb-2">
                Current Balance (£)
              </label>
              <input
                type="number"
                id="currentBalance"
                step="0.01"
                min="0"
                value={currentBalance}
                onChange={(e) => setCurrentBalance(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="0.00"
              />
              <p className="mt-1 text-xs text-gray-500">
                Your current savings/emergency fund balance
              </p>
            </div>

            {currentBalance && currentMonthlyCost > 0 && (
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-700">Runway:</span>
                    <span className="text-lg font-bold text-gray-900">
                      {runwayMonths.toFixed(1)} months
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-700">Days:</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {(runwayMonths * 30).toFixed(0)} days
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Based on £{currentMonthlyCost.toFixed(2)}/month survival cost
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Tip:</strong> Your emergency fund should cover at least 1-3 months of survival costs.
              Track your emergency fund progress in the{' '}
              <Link href="/dashboard/emergency-fund" className="underline font-semibold">
                Emergency Fund
              </Link>{' '}
              section.
            </p>
          </div>
        </div>

        {/* Info */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-2">About Burn Rate</h3>
          <p className="text-sm text-gray-700 mb-2">
            Your burn rate (monthly survival cost) is the minimum amount you need each month to cover essential expenses:
          </p>
          <ul className="text-sm text-gray-700 list-disc list-inside space-y-1">
            <li>Housing (rent/mortgage)</li>
            <li>Food (minimum essentials)</li>
            <li>Utilities (electricity, water, gas)</li>
            <li>Basic transportation</li>
            <li>Essential insurance</li>
          </ul>
          <p className="text-sm text-gray-600 mt-3">
            This is different from your total spending—it's the bare minimum to survive, not thrive.
          </p>
        </div>
      </div>
    </div>
  )
}

