import type { AppStateV1, Habit } from '../app/types'
import { habitStreak, levelFromXp, totalCompletions } from '../app/gamification'

export type Achievement = {
  id: string
  title: string
  description: string
  icon: string
  isUnlocked: (state: AppStateV1) => boolean
}

function maxStreak(state: AppStateV1): number {
  let best = 0
  for (const h of state.habits) best = Math.max(best, habitStreak(state, h))
  return best
}

function activeHabits(state: AppStateV1): Habit[] {
  return state.habits.filter((h) => !h.archived)
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'a_first_checkin',
    title: 'First Step',
    description: 'Complete your first habit check-in.',
    icon: 'spark',
    isUnlocked: (s) => totalCompletions(s) >= 1,
  },
  {
    id: 'a_three_habits',
    title: 'Loadout Ready',
    description: 'Create 3 active habits.',
    icon: 'backpack',
    isUnlocked: (s) => activeHabits(s).length >= 3,
  },
  {
    id: 'a_three_day_streak',
    title: 'Streak Starter',
    description: 'Reach a 3-day streak on any habit.',
    icon: 'flame',
    isUnlocked: (s) => maxStreak(s) >= 3,
  },
  {
    id: 'a_seven_day_streak',
    title: 'Unbreakable Week',
    description: 'Reach a 7-day streak on any habit.',
    icon: 'crown',
    isUnlocked: (s) => maxStreak(s) >= 7,
  },
  {
    id: 'a_25_completions',
    title: 'Quest Grinder',
    description: 'Log 25 total completions.',
    icon: 'swords',
    isUnlocked: (s) => totalCompletions(s) >= 25,
  },
  {
    id: 'a_level_5',
    title: 'Level 5 Hero',
    description: 'Reach level 5.',
    icon: 'badge',
    isUnlocked: (s) => levelFromXp(s.stats.xp).level >= 5,
  },
]
