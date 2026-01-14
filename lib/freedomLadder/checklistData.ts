import type { FreedomLevel, MetaKey } from './types'

// All checklist items from FREEDOM_LADDER_GUIDE.md
// Format: Level -> MetaKey -> Array of item text
export const CHECKLIST_DATA: Record<FreedomLevel, Record<MetaKey, string[]>> = {
  0: {
    raisingCapital: [
      'Emergency fund first: Save £1,000 in cash (30-60 days)',
      'Track every penny: Use simple spreadsheet to know where money goes',
      'Eliminate one leak: Cut lowest-value subscription or expense this week',
      'Capture all income: Ensure you\'re claiming tax benefits, work perks, pension match',
    ],
    expandingClarity: [
      'Know your burn rate: Calculate monthly minimum survival cost',
      'Skill audit: List 10 skills you have. Mark which are replaceable vs. scarce',
      'Time audit: Track one week—how many hours truly owned by employer vs. you?',
      'Fear inventory: Write down top 3 fears. Name them specifically.',
    ],
    deepeningAlignment: [
      'Define freedom: Write 3 sentences describing what freedom means to you',
      'Values check: Does current job align with who you want to become? (Honest yes/no)',
      'Health baseline: Sleep, exercise, nutrition—score each 1-10. Fix the lowest.',
      'Relationship audit: Are closest relationships energy-giving or energy-draining?',
    ],
    strengtheningResilience: [
      'Reduce single points of failure: Don\'t rely on one income source long-term',
      'Build emotional runway: Practice saying no to non-essential requests',
      'Legal protection: Ensure contracts, tax status, benefits are correctly set up',
      'Health insurance/safety net: Verify coverage exists',
    ],
    acceleratingInfluence: [
      'Internal visibility: Volunteer for one project that gets you noticed',
      'Start documenting: Write down one thing you learned each week',
      'Connect with one person: Reach out to someone who\'s 2-3 years ahead',
      'Polish LinkedIn: Update with clear skills and achievements',
    ],
    compoundingLearning: [
      'Learn one high-demand skill: Pick from your field\'s top 5 most-wanted skills',
      'Create feedback loop: Ask manager/mentor for monthly feedback',
      'Fix one weakness: Choose skill that\'s holding you back most',
      'Read/consume strategically: 2 hours/week on career-relevant content',
    ],
    designingLeverage: [
      'Automate one thing: Bill payments, savings transfer, task at work',
      'Use templates: Don\'t recreate emails, reports, processes from scratch',
      'Batch similar tasks: Group emails, calls, admin into blocks',
      'Ask for tools: Request software/resources that multiply your output',
    ],
  },
  1: {
    raisingCapital: [
      '3-6 month runway: Save £10,000-£20,000 in accessible account',
      'Start investing: Open ISA, contribute £200-500/month to index funds',
      'Maximize employer match: Ensure pension contributions are optimized',
      'Create income buffer: Build £5k "fuck-you money" fund separate from emergency',
      'Track net worth monthly: Simple spreadsheet with assets minus debts',
    ],
    expandingClarity: [
      'Map your market value: Research salary ranges for your role + skills',
      'Identify leverage skills: Which 3 skills would 10x your options?',
      'Create decision matrix: Define criteria for when to leave current role',
      'Clarify career path: Write 1-year, 3-year, 5-year target roles',
      'Weekly priorities: Use Eisenhower matrix for time allocation',
    ],
    deepeningAlignment: [
      'Personal mission statement: Write it. Review quarterly.',
      'Audit time against values: Does daily work align with long-term identity?',
      'Build side identity: Start being known for something beyond job title',
      'Invest in relationships: Schedule regular time with energy-giving people',
      'Health systems: Lock in exercise routine, meal prep, sleep hygiene',
    ],
    strengtheningResilience: [
      'Diversify income sources: Start exploring side income (even £100/month)',
      'Build reputation outside company: Blog, GitHub, speaking, writing',
      'Network aggressively: 2 coffee chats/month with people in target roles',
      'Learn adjacent skills: Ensure you\'re not siloed in one narrow domain',
      'Stress test finances: Run scenarios—what if laid off tomorrow?',
    ],
    acceleratingInfluence: [
      'Publish knowledge: Blog, Twitter, LinkedIn—share 1 insight/week',
      'Speak at events: Internal lunch & learns, then external meetups',
      'Mentor someone: Teaching solidifies expertise + builds reputation',
      'Build in public: Share projects, learnings, wins publicly',
      'Cultivate sponsors: Find 2-3 senior people who advocate for you',
    ],
    compoundingLearning: [
      'Deep work blocks: 2-4 hours daily on high-leverage skill development',
      'Run experiments: Test new approaches, track results, iterate',
      'Monthly retrospective: What worked? What failed? What to try next?',
      'Build knowledge system: Second brain in Notion for compounding insights',
      'Teach to learn: Write tutorials, explain concepts to others',
    ],
    designingLeverage: [
      'Build systems: Document your processes, create templates, automate',
      'Create IP: Build side projects that could generate passive income',
      'Delegate/outsource: Use VA or automation for low-value tasks (if affordable)',
      'Focus on force multipliers: What amplifies your output 10x?',
      'Start building audience: Even 100 engaged people = leverage',
    ],
  },
  2: {
    raisingCapital: [
      '12-24 month runway: £40,000-£80,000 liquid savings',
      'Investment portfolio: £50k+ in diversified assets (stocks, bonds, maybe property)',
      'Side income flowing: £500-£2,000/month from non-employment sources',
      'Asset acquisition: Start buying income-generating assets (rentals, businesses, IP)',
      'Optimize tax: Use all allowances, consider limited company structure',
    ],
    expandingClarity: [
      'Define your niche: What\'s your unique positioning in market?',
      'Build decision frameworks: Systematize how you evaluate opportunities',
      'Map leverage points: Where does 20% effort = 80% results?',
      'Quarterly strategy reviews: Assess what\'s working, what\'s not',
      'Track leading indicators: Monitor signals that predict future success',
    ],
    deepeningAlignment: [
      'Life architecture: Design systems for health, relationships, growth, wealth',
      'Values-based portfolio: Ensure investments + work align with beliefs',
      'Protect energy: Say no to 80% of opportunities',
      'Build family systems: Align partner on goals, finances, priorities',
      'Legacy thinking: What do you want to build that outlasts you?',
    ],
    strengtheningResilience: [
      'Multiple income streams: 3-5 uncorrelated sources (salary, investments, products, services)',
      'Antifragile positioning: Build systems that improve under stress',
      'Insurance against downside: Hedges, options, backup plans',
      'Geographic optionality: Could you work/earn from anywhere?',
      'Skill stacking: Combine rare skills into unique, defensible position',
    ],
    acceleratingInfluence: [
      'Authority content: Publish definitive guides, frameworks, systems',
      'Speaking circuit: Paid speaking gigs, podcast tours, workshops',
      'Advisory roles: Get paid to advise startups, companies, investors',
      'Curate community: Build/lead group around your niche',
      'Strategic partnerships: Collaborate with peers for mutual amplification',
    ],
    compoundingLearning: [
      'Capture proprietary insights: Build knowledge moats others can\'t replicate',
      'Run learning experiments: Test contrarian ideas, document findings',
      'Build feedback systems: Data-driven iteration on all projects',
      'Meta-learning: Study how you learn, optimize the process itself',
      'Cross-domain synthesis: Combine insights from multiple fields',
    ],
    designingLeverage: [
      'Build productized services: Package expertise into scalable offers',
      'Create digital products: Courses, templates, tools, guides',
      'Hire/delegate: Use others\' time to multiply your capacity',
      'Build distribution: Email list, social following, partnerships',
      'Compound IP: Each project builds on previous work',
    ],
  },
  3: {
    raisingCapital: [
      'Indefinite runway: Assets generate more than expenses',
      'Asset portfolio: £250k+ in income-generating assets',
      'Multiple businesses/products: 3+ revenue streams, each £2k+/month',
      'Strategic reserves: 2-5 years expenses in liquid + semi-liquid assets',
      'Wealth compounds itself: Focus shifts from earning to preserving/growing wealth',
    ],
    expandingClarity: [
      'Strategic clarity: Say no to everything except 10x opportunities',
      'System thinking: See patterns, leverage points, compounding loops',
      'Inverse thinking: Focus on avoiding catastrophic mistakes',
      'Long-term optimization: Decades, not quarters',
      'Second-order thinking: What are consequences of consequences?',
    ],
    deepeningAlignment: [
      'Life on your terms: Work only on projects that energize you',
      'Impact focus: Shift from income to meaning and legacy',
      'Generosity systems: Give time, money, knowledge strategically',
      'Deep relationships: Invest heavily in few, high-quality connections',
      'Continuous realignment: Question everything quarterly',
    ],
    strengtheningResilience: [
      'Antifragile wealth: Portfolio improves in volatility',
      'Uncorrelated assets: Real estate, businesses, stocks, crypto, commodities',
      'Geographic diversification: Assets and income across countries',
      'Legacy protection: Trusts, structures, succession plans',
      'Health as wealth: Premium healthcare, prevention, longevity',
    ],
    acceleratingInfluence: [
      'Category authority: Known as top 5 globally in your niche',
      'Platform leverage: Large audience that trusts your recommendations',
      'Deal flow access: Opportunities come to you first',
      'Network effects: Your network actively creates value for you',
      'Amplification systems: Small actions = massive reach',
    ],
    compoundingLearning: [
      'Wisdom accumulation: Deep expertise + pattern recognition',
      'Learning as play: Only study what fascinates you',
      'Knowledge multiplication: Teaching, writing, building in public',
      'Intellectual compounding: Each insight builds on decades of prior work',
      'Beginner\'s mind: Stay curious, question assumptions, explore edges',
    ],
    designingLeverage: [
      'Maximum leverage: Capital, code, content, people working for you',
      'Passive income machines: Assets that generate without your time',
      'Scalable impact: Decisions that affect thousands/millions',
      'Team leverage: Hire A-players, delegate everything possible',
      'Compounding systems: Every project makes the next one easier',
    ],
  },
}

// Helper function to generate checklist item ID
export function generateChecklistItemId(level: FreedomLevel, metaKey: MetaKey, index: number): string {
  return `level${level}-${metaKey}-${index}`
}

// Helper function to get all items for a level
export function getChecklistItemsForLevel(level: FreedomLevel): Array<{ id: string; metaKey: MetaKey; text: string; index: number }> {
  const items: Array<{ id: string; metaKey: MetaKey; text: string; index: number }> = []
  
  const levelData = CHECKLIST_DATA[level]
  const metaKeys: MetaKey[] = ['raisingCapital', 'expandingClarity', 'deepeningAlignment', 'strengtheningResilience', 'acceleratingInfluence', 'compoundingLearning', 'designingLeverage']
  
  for (const metaKey of metaKeys) {
    const texts = levelData[metaKey]
    texts.forEach((text, index) => {
      items.push({
        id: generateChecklistItemId(level, metaKey, index),
        metaKey,
        text,
        index,
      })
    })
  }
  
  return items
}

