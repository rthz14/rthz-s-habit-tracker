import { differenceInCalendarDays, startOfDay } from 'date-fns'
import type { AppStateV1, Habit } from './types'
import { dateKey, fromDateKey, lastNDays, todayKey } from '../lib/dates'

export function isHabitDueOnDate(habit: Habit, d: Date): boolean {
  if (habit.archived) return false
  if (habit.schedule.type === 'daily') return true
  const day = d.getDay()
  return habit.schedule.daysOfWeek.includes(day)
}

export function getCompletion(state: AppStateV1, habitId: string, key: string): number {
  return state.checkins[habitId]?.[key] ?? 0
}

export function setCompletionMap(
  checkins: AppStateV1['checkins'],
  habitId: string,
  key: string,
  value: number,
): AppStateV1['checkins'] {
  const next = { ...checkins }
  const habitMap = { ...(next[habitId] ?? {}) }
  if (value <= 0) delete habitMap[key]
  else habitMap[key] = value
  next[habitId] = habitMap
  return next
}

export function habitStreak(state: AppStateV1, habit: Habit, upTo: Date = new Date()): number {
  // Count consecutive due days completed, backwards from upTo.
  let streak = 0
  let cursor = startOfDay(upTo)
  for (let i = 0; i < 365; i += 1) {
    if (!isHabitDueOnDate(habit, cursor)) {
      cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000)
      continue
    }
    const key = dateKey(cursor)
    const val = getCompletion(state, habit.id, key)
    const done = habit.kind === 'check' ? val >= 1 : val >= habit.target
    if (!done) break
    streak += 1
    cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000)
  }
  return streak
}

export function totalCompletions(state: AppStateV1): number {
  let sum = 0
  for (const habitId of Object.keys(state.checkins)) {
    const m = state.checkins[habitId]
    for (const key of Object.keys(m)) {
      sum += Math.max(0, m[key] ?? 0)
    }
  }
  return sum
}

export function weeklyCompletions(state: AppStateV1, end: Date = new Date()): number {
  const days = lastNDays(7, end)
  let sum = 0
  for (const habit of state.habits) {
    for (const d of days) {
      if (!isHabitDueOnDate(habit, d)) continue
      const key = dateKey(d)
      const v = getCompletion(state, habit.id, key)
      if (habit.kind === 'check') sum += v >= 1 ? 1 : 0
      else sum += Math.min(habit.target, v)
    }
  }
  return sum
}

export function todayProgress(state: AppStateV1, now: Date = new Date()): { done: number; total: number } {
  const key = dateKey(now)
  let total = 0
  let done = 0
  for (const habit of state.habits) {
    if (!isHabitDueOnDate(habit, now)) continue
    total += 1
    const v = getCompletion(state, habit.id, key)
    if (habit.kind === 'check') {
      if (v >= 1) done += 1
    } else {
      if (v >= habit.target) done += 1
    }
  }
  return { done, total }
}

export function xpForLevel(level: number): number {
  // Quadratic curve: L1=0, L2=75, L3=300, L4=675 ...
  const l = Math.max(1, Math.floor(level))
  return 75 * (l - 1) * (l - 1)
}

export function levelFromXp(xp: number): { level: number; intoLevel: number; nextAt: number } {
  const safeXp = Math.max(0, Math.floor(xp))
  let level = 1
  while (xpForLevel(level + 1) <= safeXp && level < 200) level += 1
  const base = xpForLevel(level)
  const nextAt = xpForLevel(level + 1)
  return { level, intoLevel: safeXp - base, nextAt }
}

export function isChallengeActive(state: AppStateV1, now: Date = new Date()): boolean {
  const ch = state.activeChallenge
  if (!ch) return false
  const start = fromDateKey(dateKey(new Date(ch.startedAt)))
  return differenceInCalendarDays(startOfDay(now), start) < ch.durationDays
}

export function challengeProgress(state: AppStateV1, now: Date = new Date()): { done: number; target: number } {
  const ch = state.activeChallenge
  if (!ch) return { done: 0, target: 0 }
  const start = startOfDay(new Date(ch.startedAt))
  const daysSince = differenceInCalendarDays(startOfDay(now), start)
  const windowDays = Math.min(Math.max(daysSince + 1, 1), ch.durationDays)
  const days = lastNDays(windowDays, now)
  let sum = 0
  for (const habit of state.habits) {
    for (const d of days) {
      if (!isHabitDueOnDate(habit, d)) continue
      const key = dateKey(d)
      const v = getCompletion(state, habit.id, key)
      if (habit.kind === 'check') sum += v >= 1 ? 1 : 0
      else sum += Math.min(habit.target, v)
    }
  }
  return { done: sum, target: ch.targetCompletions }
}

export function defaultMotivation(state: AppStateV1): string {
  const { done, total } = todayProgress(state)
  if (total === 0) return "Set a habit, then win the day."
  if (done === 0) return "Start small. One check-in counts."
  if (done < total) return "Momentum looks good. Keep it going."
  return "Quest complete. Protect that streak."
}

export function dueHabitsToday(state: AppStateV1): Habit[] {
  const now = new Date()
  return state.habits.filter((h) => isHabitDueOnDate(h, now))
}

export function todaysKey(): string {
  return todayKey()
}
