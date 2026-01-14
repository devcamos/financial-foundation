'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import type { FreedomLadderProgress, MetaKey } from '@/lib/freedomLadder/types'
import {
  loadFreedomLadderProgress,
  saveFreedomLadderProgress,
  createInitialProgress,
} from '@/lib/freedomLadder/storage'
import {
  calculateAverageScore,
  findWeakestMetaKey,
  toggleChecklistItem,
  getChecklistCompletionStats,
} from '@/lib/freedomLadder/logic'
import {
  getChecklistItemsForLevel,
} from '@/lib/freedomLadder/checklistData'
import {
  META_KEY_LABELS,
  LEVEL_LABELS,
  LEVEL_DESCRIPTIONS,
} from '@/lib/freedomLadder/types'

export default function ProgressPage() {
  const { data: session } = useSession()
  const userId = (session?.user as any)?.id
  const [progress, setProgress] = useState<FreedomLadderProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const [editingScores, setEditingScores] = useState(false)

  // Load progress on mount and when userId changes
  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    const loadProgress = async () => {
      try {
        const loaded = await loadFreedomLadderProgress(userId)
        if (loaded) {
          setProgress(loaded)
        } else {
          setProgress(createInitialProgress(0))
        }
      } catch (error) {
        console.error('Error loading freedom ladder progress:', error)
        setProgress(createInitialProgress(0))
      } finally {
        setLoading(false)
      }
    }

    loadProgress()
  }, [userId])

  // Save progress whenever it changes (only if userId is available)
  useEffect(() => {
    if (progress && !loading && userId) {
      const saveProgress = async () => {
        try {
          await saveFreedomLadderProgress(progress, userId)
        } catch (error) {
          console.error('Error saving freedom ladder progress:', error)
          alert('Failed to save progress. Please try again.')
        }
      }
      saveProgress()
    }
  }, [progress, loading, userId])

  if (loading || !progress) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  const averageScore = calculateAverageScore(progress.metaKeyScores)
  const weakest = findWeakestMetaKey(progress.metaKeyScores)
  
  // Get checklist items for current level
  const checklistItems = getChecklistItemsForLevel(progress.currentLevel)
  const completionStats = getChecklistCompletionStats(progress, progress.currentLevel)

  const handleLevelChange = (newLevel: number) => {
    setProgress({
      ...progress,
      currentLevel: newLevel as 0 | 1 | 2 | 3,
    })
  }

  const handleScoreChange = (metaKey: MetaKey, newScore: number) => {
    setProgress({
      ...progress,
      metaKeyScores: {
        ...progress.metaKeyScores,
        [metaKey]: Math.max(1, Math.min(5, newScore)),
      },
    })
  }

  const handleChecklistToggle = (itemId: string) => {
    setProgress(toggleChecklistItem(progress, itemId))
  }

  // Group items by meta-key
  const itemsByMetaKey: Record<MetaKey, typeof checklistItems> = {
    raisingCapital: [],
    expandingClarity: [],
    deepeningAlignment: [],
    strengtheningResilience: [],
    acceleratingInfluence: [],
    compoundingLearning: [],
    designingLeverage: [],
  }

  checklistItems.forEach((item) => {
    itemsByMetaKey[item.metaKey].push(item)
  })

  const getScoreColor = (score: number) => {
    if (score <= 2) return 'bg-red-500'
    if (score <= 3) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getScoreLabel = (score: number) => {
    if (score <= 2) return 'Weak'
    if (score <= 3) return 'Developing'
    if (score <= 4) return 'Strong'
    return 'Excellent'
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Freedom Ladder Progress</h1>
          <p className="text-gray-600">
            Track your journey from dependency to ownership. Assess your progress across the seven meta-keys.
          </p>
        </div>

        {/* Current Level */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Current Level</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Which level are you at today?
              </label>
              <select
                value={progress.currentLevel}
                onChange={(e) => handleLevelChange(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {[0, 1, 2, 3].map((level) => (
                  <option key={level} value={level}>
                    {LEVEL_LABELS[level as 0 | 1 | 2 | 3]}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm text-gray-600">
                {LEVEL_DESCRIPTIONS[progress.currentLevel]}
              </p>
            </div>
          </div>
        </div>

        {/* Meta-Key Scores */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Seven Meta-Keys</h2>
            <button
              onClick={() => setEditingScores(!editingScores)}
              className="text-sm text-emerald-600 hover:text-emerald-800 font-medium"
            >
              {editingScores ? 'Done Editing' : 'Edit Scores'}
            </button>
          </div>

          <div className="space-y-4">
            {(Object.keys(META_KEY_LABELS) as MetaKey[]).map((metaKey) => {
              const score = progress.metaKeyScores[metaKey]
              const label = META_KEY_LABELS[metaKey]
              const isWeakest = weakest.key === metaKey

              return (
                <div
                  key={metaKey}
                  className={`p-4 border-2 rounded-lg ${
                    isWeakest ? 'border-orange-300 bg-orange-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{label}</span>
                      {isWeakest && (
                        <span className="text-xs px-2 py-1 bg-orange-200 text-orange-800 rounded-full">
                          Weakest
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {editingScores ? (
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={score}
                          onChange={(e) => handleScoreChange(metaKey, parseInt(e.target.value) || 1)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                        />
                      ) : (
                        <span className="text-lg font-bold text-gray-900">{score}/5</span>
                      )}
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getScoreColor(score)}`}
                      style={{ width: `${(score / 5) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{getScoreLabel(score)}</p>
                </div>
              )
            })}
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Average Score</span>
              <span className="text-2xl font-bold text-gray-900">
                {averageScore.toFixed(1)}/5
              </span>
            </div>
          </div>
        </div>

        {/* Checklist Items */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Checklist Items</h2>
            <div className="text-sm text-gray-600">
              {completionStats.completed}/{completionStats.total} completed
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-6">
            Check off items as you complete them. Your progress is saved and persists when switching levels.
          </p>

          <div className="space-y-6">
            {(Object.keys(META_KEY_LABELS) as MetaKey[]).map((metaKey) => {
              const items = itemsByMetaKey[metaKey]
              if (items.length === 0) return null

              const metaKeyStats = completionStats.byMetaKey[metaKey]
              const isWeakest = weakest.key === metaKey

              return (
                <div
                  key={metaKey}
                  className={`border-2 rounded-lg p-4 ${
                    isWeakest ? 'border-orange-300 bg-orange-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{META_KEY_LABELS[metaKey]}</h3>
                      {isWeakest && (
                        <span className="text-xs px-2 py-1 bg-orange-200 text-orange-800 rounded-full">
                          Weakest
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-gray-600">
                      {metaKeyStats.completed}/{metaKeyStats.total}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {items.map((item) => {
                      const isChecked = progress.checklistItems[item.id] === true
                      return (
                        <label
                          key={item.id}
                          className="flex items-start gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleChecklistToggle(item.id)}
                            className="mt-1 w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                          />
                          <span className={`flex-1 text-sm ${isChecked ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                            {item.text}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Guide Link */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Want to Learn More?</h3>
          <p className="text-sm text-gray-700 mb-4">
            The Freedom Ladder framework provides detailed guidance for each level and meta-key.
            Review the complete guide for comprehensive action items and strategies.
          </p>
          <p className="text-sm text-gray-600">
            The complete Freedom Ladder guide is available in the project repository as <code className="px-1 py-0.5 bg-gray-200 rounded text-xs">FREEDOM_LADDER_GUIDE.md</code>
          </p>
        </div>
      </div>
    </div>
  )
}

