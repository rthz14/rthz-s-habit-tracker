import type { Challenge } from '../app/types'
import { id } from '../lib/id'

type ChallengeTemplate = {
  title: string
  description: string
  targetCompletions: number
  rewardCoins: number
  rewardBadgeId: string
  durationDays: number
}

const TEMPLATES: ChallengeTemplate[] = [
  {
    title: 'Seven-Day Sprint',
    description: 'Log 12 completions in the next 7 days.',
    targetCompletions: 12,
    rewardCoins: 75,
    rewardBadgeId: 'badge_sprint',
    durationDays: 7,
  },
  {
    title: 'Consistency Contract',
    description: 'Finish 5 days in a row with at least 1 completion.',
    targetCompletions: 5,
    rewardCoins: 55,
    rewardBadgeId: 'badge_contract',
    durationDays: 7,
  },
  {
    title: 'Power Week',
    description: 'Rack up 20 completions this week.',
    targetCompletions: 20,
    rewardCoins: 120,
    rewardBadgeId: 'badge_powerweek',
    durationDays: 7,
  },
]

export function rollChallenge(now: Date = new Date()): Challenge {
  const t = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)]
  return {
    id: id('challenge'),
    title: t.title,
    description: t.description,
    targetCompletions: t.targetCompletions,
    rewardCoins: t.rewardCoins,
    rewardBadgeId: t.rewardBadgeId,
    durationDays: t.durationDays,
    startedAt: now.toISOString(),
  }
}
