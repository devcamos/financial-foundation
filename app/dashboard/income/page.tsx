'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Income {
  id: string
  amount: number
  source: string
  frequency: string
  taxStatus: string | null
  description: string | null
  createdAt: string
  updatedAt: string
}

const INCOME_SOURCES = [
  'Salary',
  'Freelance',
  'Investment',
  'Benefits',
  'Rental',
  'Dividends',
  'Other',
]

const FREQUENCY_OPTIONS = ['monthly', 'weekly', 'yearly', 'one-time']
const TAX_STATUS_OPTIONS = ['taxable', 'tax-free', 'tax-deferred', null]

export default function IncomePage() {
  const [income, setIncome] = useState<Income[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  
  // Form state
  const [amount, setAmount] = useState('')
  const [source, setSource] = useState('Salary')
  const [frequency, setFrequency] = useState('monthly')
  const [taxStatus, setTaxStatus] = useState<string | null>(null)
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Load income on mount
  useEffect(() => {
    loadIncome()
  }, [])

  const loadIncome = async () => {
    try {
      const response = await fetch('/api/income')
      if (response.ok) {
        const data = await response.json()
        setIncome(data.income || [])
      }
    } catch (error) {
      console.error('Error loading income:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const response = await fetch('/api/income', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(amount),
          source,
          frequency,
          taxStatus: taxStatus || null,
          description: description || null,
        }),
      })

      if (response.ok) {
        await loadIncome()
        setAmount('')
        setSource('Salary')
        setFrequency('monthly')
        setTaxStatus(null)
        setDescription('')
        setShowForm(false)
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to add income')
      }
    } catch (error) {
      console.error('Error adding income:', error)
      alert('Failed to add income')
    } finally {
      setSubmitting(false)
    }
  }

  // Calculate monthly equivalent income
  const calculateMonthlyEquivalent = (inc: Income): number => {
    switch (inc.frequency) {
      case 'monthly':
        return inc.amount
      case 'weekly':
        return inc.amount * 4.33
      case 'yearly':
        return inc.amount / 12
      case 'one-time':
        return 0
      default:
        return inc.amount
    }
  }

  const monthlyIncome = income
    .filter((inc) => inc.frequency !== 'one-time')
    .reduce((sum, inc) => sum + calculateMonthlyEquivalent(inc), 0)
  
  const oneTimeIncome = income
    .filter((inc) => inc.frequency === 'one-time')
    .reduce((sum, inc) => sum + inc.amount, 0)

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Capture All Income</h1>
          <p className="text-gray-600">
            Ensure you're claiming all tax benefits, work perks, and pension matches. Don't leave money on the table.
          </p>
        </div>

        {/* Summary */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Monthly Income</p>
              <p className="text-3xl font-bold text-gray-900">£{monthlyIncome.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">One-Time Income</p>
              <p className="text-3xl font-bold text-gray-900">£{oneTimeIncome.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Sources</p>
              <p className="text-3xl font-bold text-gray-900">{income.length}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
          >
            {showForm ? 'Cancel' : 'Add Income Source'}
          </button>
        </div>

        {/* Add Income Form */}
        {showForm && (
          <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add Income Source</h2>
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-2">
                  Source
                </label>
                <select
                  id="source"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {INCOME_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="frequency" className="block text-sm font-medium text-gray-700 mb-2">
                  Frequency
                </label>
                <select
                  id="frequency"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {FREQUENCY_OPTIONS.map((freq) => (
                    <option key={freq} value={freq}>
                      {freq.charAt(0).toUpperCase() + freq.slice(1).replace('-', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="taxStatus" className="block text-sm font-medium text-gray-700 mb-2">
                  Tax Status (optional)
                </label>
                <select
                  id="taxStatus"
                  value={taxStatus || ''}
                  onChange={(e) => setTaxStatus(e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Not specified</option>
                  <option value="taxable">Taxable</option>
                  <option value="tax-free">Tax-free</option>
                  <option value="tax-deferred">Tax-deferred</option>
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Additional details"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Adding...' : 'Add Income Source'}
              </button>
            </form>
          </div>
        )}

        {/* Income List */}
        <div className="bg-white shadow-lg rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Income Sources</h2>
          {income.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              No income sources tracked yet. Add your first income source to start capturing all income.
            </p>
          ) : (
            <div className="space-y-2">
              {income.map((inc) => {
                const monthlyEquivalent = calculateMonthlyEquivalent(inc)
                return (
                  <div
                    key={inc.id}
                    className="flex justify-between items-center py-3 border-b border-gray-200"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-gray-900">{inc.source}</span>
                        <span className="text-sm px-2 py-1 bg-purple-100 text-purple-700 rounded">
                          {inc.frequency}
                        </span>
                        {inc.taxStatus && (
                          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                            {inc.taxStatus}
                          </span>
                        )}
                      </div>
                      {inc.description && (
                        <p className="text-sm text-gray-600 mt-1">{inc.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">£{inc.amount.toFixed(2)}</p>
                      {inc.frequency !== 'one-time' && monthlyEquivalent !== inc.amount && (
                        <p className="text-xs text-gray-500">
                          ≈ £{monthlyEquivalent.toFixed(2)}/mo
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

