import type { AppStateV1 } from '../app/types'
import { todayProgress } from '../app/gamification'

const STARTERS = [
  'Tiny win first. The rest follows.',
  'Make it easy to start.',
  'One rep is still a rep.',
  'Show up. That is the game.',
]

const MIDWAY = [
  'Momentum is a superpower. Keep it.',
  'You are building proof, not perfection.',
  'Stack one more check-in.',
  'This is what consistency looks like.',
]

const FINISHERS = [
  'Day cleared. Protect your streak tomorrow.',
  'Quest complete. Take the win.',
  'All done. Future-you says thanks.',
]

export function pickMotivation(state: AppStateV1, now: Date = new Date()): string {
  const { done, total } = todayProgress(state, now)
  if (total === 0) return 'Create a habit and start your first quest.'
  if (done === 0) return STARTERS[Math.floor(Math.random() * STARTERS.length)]
  if (done < total) return MIDWAY[Math.floor(Math.random() * MIDWAY.length)]
  return FINISHERS[Math.floor(Math.random() * FINISHERS.length)]
}
