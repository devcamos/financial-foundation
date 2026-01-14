'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import type { EmergencyFund } from '@/lib/emergencyFund/types'
import { loadEmergencyFund, saveEmergencyFund } from '@/lib/emergencyFund/storage'
import { updateSafetyAssumptions } from '@/lib/emergencyFund/logic'

interface Expense {
  id: string
  amount: number
  category: string
  description: string | null
  date: string
  createdAt: string
  updatedAt: string
}

const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Entertainment',
  'Shopping',
  'Health',
  'Education',
  'Other',
]

export default function ExpensesPage() {
  const { data: session } = useSession()
  const userId = (session?.user as any)?.id
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  
  // Form state
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [submitting, setSubmitting] = useState(false)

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
      }
    } catch (error) {
      console.error('Error loading expenses:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(amount),
          category,
          description: description || null,
          date,
        }),
      })

      if (response.ok) {
        await loadExpenses()
        setAmount('')
        setDescription('')
        setDate(new Date().toISOString().split('T')[0])
        setShowForm(false)
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to add expense')
      }
    } catch (error) {
      console.error('Error adding expense:', error)
      alert('Failed to add expense')
    } finally {
      setSubmitting(false)
    }
  }

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const expensesByCategory = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount
    return acc
  }, {} as Record<string, number>)

  // Calculate monthly burn rate (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentExpenses = expenses.filter((exp) => {
    const expDate = new Date(exp.date)
    return expDate >= thirtyDaysAgo
  })
  const monthlyBurnRate = recentExpenses.length > 0
    ? recentExpenses.reduce((sum, exp) => sum + exp.amount, 0)
    : expenses.length > 0
    ? (() => {
        const total = expenses.reduce((sum, exp) => sum + exp.amount, 0)
        const daysDiff = Math.max(1, Math.floor(
          (new Date().getTime() - new Date(expenses[expenses.length - 1].date).getTime()) /
          (1000 * 60 * 60 * 24)
        ))
        return (total / daysDiff) * 30
      })()
    : 0

  // Emergency fund update state
  const [showUpdateEmergencyFund, setShowUpdateEmergencyFund] = useState(false)
  const [updatingEmergencyFund, setUpdatingEmergencyFund] = useState(false)

  const handleUpdateEmergencyFund = async () => {
    if (!monthlyBurnRate || monthlyBurnRate <= 0) {
      alert('Please track some expenses first to calculate burn rate')
      return
    }

    if (!userId) {
      alert('Please sign in to update your emergency fund')
      return
    }

    setUpdatingEmergencyFund(true)
    try {
      // Load current emergency fund from database
      const currentFund = await loadEmergencyFund(userId)
      
      if (!currentFund) {
        alert('Emergency fund not found. Please set up your emergency fund first.')
        setUpdatingEmergencyFund(false)
        return
      }

      // Update monthly survival cost (preserve target runway months)
      const updatedFund = updateSafetyAssumptions(
        currentFund,
        monthlyBurnRate,
        currentFund.targetRunwayMonths || 1
      )

      // Save updated fund
      await saveEmergencyFund(updatedFund, userId)
      
      alert(`Emergency fund monthly survival cost updated to £${monthlyBurnRate.toFixed(2)}`)
      setShowUpdateEmergencyFund(false)
    } catch (error) {
      console.error('Error updating emergency fund:', error)
      alert(error instanceof Error ? error.message : 'Failed to update emergency fund')
    } finally {
      setUpdatingEmergencyFund(false)
    }
  }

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Track Expenses</h1>
          <p className="text-gray-600">
            Track every expense and calculate your burn rate. Know exactly where your money goes and how long it will last.
          </p>
        </div>

        {/* Summary */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Expenses</p>
              <p className="text-3xl font-bold text-gray-900">£{totalExpenses.toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-1">{expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Monthly Burn Rate</p>
              <p className="text-3xl font-bold text-gray-900">£{monthlyBurnRate.toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-1">Last 30 days</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Average per Expense</p>
              <p className="text-3xl font-bold text-gray-900">
                £{expenses.length > 0 ? (totalExpenses / expenses.length).toFixed(2) : '0.00'}
              </p>
            </div>
          </div>
          
          {/* Update Emergency Fund Option */}
          {monthlyBurnRate > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Update Emergency Fund</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Use this burn rate (£{monthlyBurnRate.toFixed(2)}/month) to update your emergency fund monthly survival cost
                  </p>
                </div>
                {!showUpdateEmergencyFund ? (
                  <button
                    onClick={() => setShowUpdateEmergencyFund(true)}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Update Emergency Fund
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleUpdateEmergencyFund}
                      disabled={updatingEmergencyFund}
                      className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
                    >
                      {updatingEmergencyFund ? 'Updating...' : 'Confirm'}
                    </button>
                    <button
                      onClick={() => setShowUpdateEmergencyFund(false)}
                      className="px-4 py-2 bg-gray-200 text-gray-800 text-sm rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          >
            {showForm ? 'Cancel' : 'Add Expense'}
          </button>
        </div>

        {/* Add Expense Form */}
        {showForm && (
          <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add Expense</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (£)
                </label>
                <input
                  type="number"
                  id="amount"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description (optional)
                </label>
                <input
                  type="text"
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="What did you spend this on?"
                />
              </div>

              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  id="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Adding...' : 'Add Expense'}
              </button>
            </form>
          </div>
        )}

        {/* Expenses by Category */}
        {Object.keys(expensesByCategory).length > 0 && (
          <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Expenses by Category</h2>
            <div className="space-y-2">
              {Object.entries(expensesByCategory)
                .sort(([, a], [, b]) => b - a)
                .map(([cat, amount]) => (
                  <div key={cat} className="flex justify-between items-center py-2 border-b border-gray-200">
                    <span className="text-gray-900">{cat}</span>
                    <span className="font-semibold text-gray-900">£{amount.toFixed(2)}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Expenses List */}
        <div className="bg-white shadow-lg rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Expenses</h2>
          {expenses.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              No expenses yet. Start tracking by adding your first expense.
            </p>
          ) : (
            <div className="space-y-2">
              {expenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex justify-between items-center py-3 border-b border-gray-200"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-gray-900">£{expense.amount.toFixed(2)}</span>
                      <span className="text-sm px-2 py-1 bg-gray-100 text-gray-700 rounded">
                        {expense.category}
                      </span>
                    </div>
                    {expense.description && (
                      <p className="text-sm text-gray-600 mt-1">{expense.description}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(expense.date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

