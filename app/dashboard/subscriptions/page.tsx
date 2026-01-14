'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Subscription {
  id: string
  name: string
  cost: number
  category: string | null
  renewalDate: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

const SUBSCRIPTION_CATEGORIES = [
  'Entertainment',
  'Software',
  'Fitness',
  'News & Media',
  'Food & Delivery',
  'Shopping',
  'Other',
]

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  
  // Form state
  const [name, setName] = useState('')
  const [cost, setCost] = useState('')
  const [category, setCategory] = useState('Entertainment')
  const [renewalDate, setRenewalDate] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // Load subscriptions on mount
  useEffect(() => {
    loadSubscriptions()
  }, [])

  const loadSubscriptions = async () => {
    try {
      const response = await fetch('/api/subscriptions')
      if (response.ok) {
        const data = await response.json()
        setSubscriptions(data.subscriptions || [])
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          cost: parseFloat(cost),
          category: category || null,
          renewalDate: renewalDate || null,
          isActive,
        }),
      })

      if (response.ok) {
        await loadSubscriptions()
        setName('')
        setCost('')
        setCategory('Entertainment')
        setRenewalDate('')
        setIsActive(true)
        setShowForm(false)
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to add subscription')
      }
    } catch (error) {
      console.error('Error adding subscription:', error)
      alert('Failed to add subscription')
    } finally {
      setSubmitting(false)
    }
  }

  const activeSubscriptions = subscriptions.filter((sub) => sub.isActive)
  const totalMonthlyCost = activeSubscriptions.reduce((sum, sub) => sum + sub.cost, 0)
  const totalYearlyCost = totalMonthlyCost * 12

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Eliminate One Leak</h1>
          <p className="text-gray-600">
            Identify and cut your lowest-value subscription or expense. Stop money from leaking away.
          </p>
        </div>

        {/* Summary */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Active Subscriptions</p>
              <p className="text-3xl font-bold text-gray-900">{activeSubscriptions.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Monthly Cost</p>
              <p className="text-3xl font-bold text-gray-900">£{totalMonthlyCost.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Yearly Cost</p>
              <p className="text-3xl font-bold text-gray-900">£{totalYearlyCost.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 font-medium"
          >
            {showForm ? 'Cancel' : 'Add Subscription'}
          </button>
        </div>

        {/* Add Subscription Form */}
        {showForm && (
          <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add Subscription</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="e.g., Netflix, Spotify"
                />
              </div>

              <div>
                <label htmlFor="cost" className="block text-sm font-medium text-gray-700 mb-2">
                  Monthly Cost (£)
                </label>
                <input
                  type="number"
                  id="cost"
                  step="0.01"
                  min="0.01"
                  required
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  Category (optional)
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  {SUBSCRIPTION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="renewalDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Next Renewal Date (optional)
                </label>
                <input
                  type="date"
                  id="renewalDate"
                  value={renewalDate}
                  onChange={(e) => setRenewalDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                  Active subscription
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Adding...' : 'Add Subscription'}
              </button>
            </form>
          </div>
        )}

        {/* Lowest Value Highlight */}
        {activeSubscriptions.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-yellow-800">
              <strong>Lowest value subscription:</strong>{' '}
              {activeSubscriptions
                .sort((a, b) => a.cost - b.cost)[0]
                ?.name} (£
              {activeSubscriptions.sort((a, b) => a.cost - b.cost)[0]?.cost.toFixed(2)}/month)
              {' '}— Consider cutting this first.
            </p>
          </div>
        )}

        {/* Subscriptions List */}
        <div className="bg-white shadow-lg rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Your Subscriptions</h2>
          {subscriptions.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              No subscriptions tracked yet. Add your first subscription to start identifying leaks.
            </p>
          ) : (
            <div className="space-y-2">
              {subscriptions
                .sort((a, b) => a.cost - b.cost)
                .map((subscription) => (
                  <div
                    key={subscription.id}
                    className={`flex justify-between items-center py-3 border-b border-gray-200 ${
                      !subscription.isActive ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-gray-900">{subscription.name}</span>
                        {subscription.category && (
                          <span className="text-sm px-2 py-1 bg-gray-100 text-gray-700 rounded">
                            {subscription.category}
                          </span>
                        )}
                        {!subscription.isActive && (
                          <span className="text-xs px-2 py-1 bg-gray-200 text-gray-600 rounded">
                            Inactive
                          </span>
                        )}
                      </div>
                      {subscription.renewalDate && (
                        <p className="text-xs text-gray-500 mt-1">
                          Next renewal: {new Date(subscription.renewalDate).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">£{subscription.cost.toFixed(2)}/mo</p>
                      <p className="text-xs text-gray-500">£{(subscription.cost * 12).toFixed(2)}/yr</p>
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

