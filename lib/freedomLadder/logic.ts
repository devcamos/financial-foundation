import type { FreedomLadderProgress, MetaKey, FreedomLevel } from './types'
import { META_KEY_LABELS } from './types'
import { getChecklistItemsForLevel, generateChecklistItemId } from './checklistData'

export function calculateAverageScore(scores: FreedomLadderProgress['metaKeyScores']): number {
  const values = Object.values(scores)
  const sum = values.reduce((acc, score) => acc + score, 0)
  return sum / values.length
}

export function findWeakestMetaKey(
  scores: FreedomLadderProgress['metaKeyScores']
): { key: MetaKey; score: number } {
  let weakest: MetaKey = 'raisingCapital'
  let lowestScore = scores.raisingCapital

  for (const [key, score] of Object.entries(scores) as [MetaKey, number][]) {
    if (score < lowestScore) {
      lowestScore = score
      weakest = key
    }
  }

  return { key: weakest, score: lowestScore }
}

export function getNextActionsForMetaKey(metaKey: MetaKey, level: number): string[] {
  // Simplified - in a full implementation, these would come from the guide
  // For now, return generic guidance based on meta key
  const actions: Record<MetaKey, Record<number, string[]>> = {
    raisingCapital: {
      0: [
        'Save £1,000 emergency fund',
        'Track every penny',
        'Eliminate one leak',
        'Capture all income',
      ],
      1: [
        'Build 3-6 month runway (£10-20k)',
        'Start investing in ISA',
        'Maximize employer match',
        'Create income buffer',
      ],
      2: [
        'Build 12-24 month runway (£40-80k)',
        'Diversify investment portfolio',
        'Generate side income (£500-2k/month)',
      ],
      3: [
        'Build indefinite runway',
        'Asset portfolio £250k+',
        'Multiple income streams',
      ],
    },
    expandingClarity: {
      0: [
        'Calculate monthly burn rate',
        'Audit your skills',
        'Track time ownership',
      ],
      1: [
        'Map your market value',
        'Identify leverage skills',
        'Define career path',
      ],
      2: [
        'Define your niche',
        'Build decision frameworks',
        'Track leading indicators',
      ],
      3: [
        'Strategic clarity',
        'System thinking',
        'Long-term optimization',
      ],
    },
    deepeningAlignment: {
      0: [
        'Define what freedom means to you',
        'Check values alignment',
        'Health baseline assessment',
      ],
      1: [
        'Write personal mission statement',
        'Audit time against values',
        'Build side identity',
      ],
      2: [
        'Design life architecture',
        'Values-based portfolio',
        'Protect energy',
      ],
      3: [
        'Work only on energizing projects',
        'Focus on impact and legacy',
        'Deep relationships',
      ],
    },
    strengtheningResilience: {
      0: [
        'Reduce single points of failure',
        'Build emotional runway',
        'Verify legal protection',
      ],
      1: [
        'Diversify income sources',
        'Build reputation outside company',
        'Network aggressively',
      ],
      2: [
        'Multiple income streams (3-5)',
        'Antifragile positioning',
        'Geographic optionality',
      ],
      3: [
        'Antifragile wealth',
        'Uncorrelated assets',
        'Geographic diversification',
      ],
    },
    acceleratingInfluence: {
      0: [
        'Volunteer for visible projects',
        'Start documenting learnings',
        'Connect with someone ahead',
      ],
      1: [
        'Publish knowledge weekly',
        'Speak at events',
        'Mentor someone',
      ],
      2: [
        'Publish authority content',
        'Build speaking circuit',
        'Advisory roles',
      ],
      3: [
        'Category authority',
        'Platform leverage',
        'Network effects',
      ],
    },
    compoundingLearning: {
      0: [
        'Learn one high-demand skill',
        'Create feedback loops',
        'Fix one weakness',
      ],
      1: [
        'Deep work blocks (2-4 hrs/day)',
        'Run experiments',
        'Build knowledge system',
      ],
      2: [
        'Capture proprietary insights',
        'Run learning experiments',
        'Cross-domain synthesis',
      ],
      3: [
        'Wisdom accumulation',
        'Learning as play',
        'Intellectual compounding',
      ],
    },
    designingLeverage: {
      0: [
        'Automate one thing',
        'Use templates',
        'Batch similar tasks',
      ],
      1: [
        'Build systems',
        'Create IP',
        'Focus on force multipliers',
      ],
      2: [
        'Build productized services',
        'Create digital products',
        'Hire/delegate',
      ],
      3: [
        'Maximum leverage',
        'Passive income machines',
        'Scalable impact',
      ],
    },
  }

  return actions[metaKey][level as 0 | 1 | 2 | 3] || []
}

// Checklist helper functions
export function toggleChecklistItem(
  progress: FreedomLadderProgress,
  itemId: string
): FreedomLadderProgress {
  return {
    ...progress,
    checklistItems: {
      ...progress.checklistItems,
      [itemId]: !progress.checklistItems[itemId],
    },
  }
}

export function getChecklistCompletionStats(
  progress: FreedomLadderProgress,
  level: FreedomLevel
): { total: number; completed: number; byMetaKey: Record<MetaKey, { total: number; completed: number }> } {
  const items = getChecklistItemsForLevel(level)
  const stats = {
    total: items.length,
    completed: 0,
    byMetaKey: {
      raisingCapital: { total: 0, completed: 0 },
      expandingClarity: { total: 0, completed: 0 },
      deepeningAlignment: { total: 0, completed: 0 },
      strengtheningResilience: { total: 0, completed: 0 },
      acceleratingInfluence: { total: 0, completed: 0 },
      compoundingLearning: { total: 0, completed: 0 },
      designingLeverage: { total: 0, completed: 0 },
    },
  }

  items.forEach((item) => {
    const isChecked = progress.checklistItems[item.id] === true
    if (isChecked) {
      stats.completed++
      stats.byMetaKey[item.metaKey].completed++
    }
    stats.byMetaKey[item.metaKey].total++
  })

  return stats
}

