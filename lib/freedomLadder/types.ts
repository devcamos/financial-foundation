export type FreedomLevel = 0 | 1 | 2 | 3

export type MetaKey = 
  | 'raisingCapital'
  | 'expandingClarity'
  | 'deepeningAlignment'
  | 'strengtheningResilience'
  | 'acceleratingInfluence'
  | 'compoundingLearning'
  | 'designingLeverage'

export interface FreedomLadderProgress {
  currentLevel: FreedomLevel // Used for VIEW filter only
  metaKeyScores: {
    raisingCapital: number // 1-5
    expandingClarity: number // 1-5
    deepeningAlignment: number // 1-5
    strengtheningResilience: number // 1-5
    acceleratingInfluence: number // 1-5
    compoundingLearning: number // 1-5
    designingLeverage: number // 1-5
  }
  checklistItems: Record<string, boolean> // Map of itemId -> checked state (e.g., "level0-raisingCapital-0": true)
  lastUpdated?: string // ISO date string
}

export const META_KEY_LABELS: Record<MetaKey, string> = {
  raisingCapital: 'Raising Capital',
  expandingClarity: 'Expanding Clarity',
  deepeningAlignment: 'Deepening Alignment',
  strengtheningResilience: 'Strengthening Resilience',
  acceleratingInfluence: 'Accelerating Influence',
  compoundingLearning: 'Compounding Learning',
  designingLeverage: 'Designing Leverage',
}

export const LEVEL_LABELS: Record<FreedomLevel, string> = {
  0: 'Level 0: Dependency Zone',
  1: 'Level 1: Employment Stability',
  2: 'Level 2: Leverage Zone',
  3: 'Level 3: Ownership/Assets',
}

export const LEVEL_DESCRIPTIONS: Record<FreedomLevel, string> = {
  0: 'No savings, replaceable skills, time owned by organization, fear-driven decisions',
  1: 'Salary, structure, skill acquisition, low agency but high safety',
  2: 'Rare skills, reputation, network, savings runway, optional side income',
  3: 'Control income & time, decisions are optional, risk is chosen',
}

