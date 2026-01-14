'use client'

import { signOut } from 'next-auth/react'
import Link from 'next/link'

interface DashboardContentProps {
  user: {
    id?: string
    name?: string | null
    email?: string | null
    image?: string | null
  }
}

export function DashboardContent({ user }: DashboardContentProps) {
  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Financial Foundation Dashboard
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Welcome back, {user?.name || user?.email}! Build your financial foundation step by step.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSignOut}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Getting Started Section */}
        <div className="mb-8 bg-white shadow-lg rounded-xl p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Getting Started</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                1
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Track Your Expenses</h4>
                <p className="text-sm text-gray-600">Start by recording where your money goes each day.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                2
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Calculate Your Burn Rate</h4>
                <p className="text-sm text-gray-600">Understand your monthly minimum survival cost.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                3
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Build Your Emergency Fund</h4>
                <p className="text-sm text-gray-600">Aim for £1,000 as your first financial goal.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                4
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Review Subscriptions</h4>
                <p className="text-sm text-gray-600">Find and eliminate unnecessary recurring expenses.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Foundation Features Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* 1. Track Every Penny */}
          <div className="bg-white overflow-hidden shadow-lg rounded-xl hover:shadow-xl transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                  Expanding Clarity
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Track Expenses</h3>
              <p className="text-sm text-gray-600 mb-4">
                Track every expense and calculate your burn rate. Know exactly where your money goes and how long it will last.
              </p>
              <Link
                href="/dashboard/expenses"
                className="inline-flex items-center justify-center w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                View Expenses
              </Link>
            </div>
          </div>


          {/* 3. emergency fund */}
          <div className="bg-white overflow-hidden shadow-lg rounded-xl hover:shadow-xl transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-xs font-semibold px-2 py-1 bg-cyan-100 text-cyan-800 rounded-full">
                  Strengthening Resilience
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Emergency Fund</h3>
              <p className="text-sm text-gray-600 mb-4">
                Save £1,000 in cash as your first financial goal. Build resilience with a 30-60 day safety net.
              </p>
              <Link
                href="/dashboard/emergency-fund"
                className="inline-flex items-center justify-center w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 font-medium"
              >
                View Emergency Fund
              </Link>
            </div>
          </div>

          {/* 4. Eliminate One Leak */}
          <div className="bg-white overflow-hidden shadow-lg rounded-xl hover:shadow-xl transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <span className="text-xs font-semibold px-2 py-1 bg-cyan-100 text-cyan-800 rounded-full">
                  Strengthening Resilience
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Manage Subscriptions</h3>
              <p className="text-sm text-gray-600 mb-4">
                Track all your subscriptions and identify leaks. Cut lowest-value expenses to stop money from leaking away.
              </p>
              <Link
                href="/dashboard/subscriptions"
                className="inline-flex items-center justify-center w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 font-medium"
              >
                View Subscriptions
              </Link>
            </div>
          </div>

          {/* 5. Capture All Income */}
          <div className="bg-white overflow-hidden shadow-lg rounded-xl hover:shadow-xl transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <span className="text-xs font-semibold px-2 py-1 bg-cyan-100 text-cyan-800 rounded-full">
                  Strengthening Resilience
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Track Income</h3>
              <p className="text-sm text-gray-600 mb-4">
                Track all income sources. Ensure you're claiming all tax benefits, work perks, and pension matches.
              </p>
              <Link
                href="/dashboard/income"
                className="inline-flex items-center justify-center w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
              >
                View Income
              </Link>
            </div>
          </div>

          {/* Freedom Ladder Progress */}
          <div className="bg-white overflow-hidden shadow-lg rounded-xl hover:shadow-xl transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-indigo-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Freedom Ladder Progress</h3>
              <p className="text-sm text-gray-600 mb-4">
                Track your journey from dependency to ownership. Assess your progress across the seven meta-keys and see your next actions.
              </p>
              <Link
                href="/dashboard/progress"
                className="inline-flex items-center justify-center w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                View Progress
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
