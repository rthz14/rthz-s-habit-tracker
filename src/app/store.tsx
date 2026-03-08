import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import type { AppAction, AppStateV1, Habit } from './types'
import { loadState, saveState } from './storage'
import { id } from '../lib/id'
import { dateKey, fromDateKey } from '../lib/dates'
import {
  challengeProgress,
  dueHabitsToday,
  getCompletion,
  habitStreak,
  isChallengeActive,
  isHabitDueOnDate,
  levelFromXp,
  setCompletionMap,
} from './gamification'
import { ACHIEVEMENTS } from '../data/achievements'
import { rollChallenge } from '../data/challenges'

type AppContextValue = {
  state: AppStateV1
  dispatch: React.Dispatch<AppAction>
  actions: {
    addHabit: (h: Omit<Habit, 'id' | 'createdAt'>) => void
    toggleCheck: (habitId: string, key?: string) => void
    bumpCount: (habitId: string, delta: number, key?: string) => void
    buyReward: (rewardItemId: string, costCoins: number) => void
    addFriend: (name: string) => void
  }
}

const AppContext = createContext<AppContextValue | null>(null)

function seedState(): AppStateV1 {
  const now = new Date().toISOString()
  return {
    version: 1,
    theme: 'sunrise',
    profile: { displayName: 'You', avatar: 'spark' },
    habits: [
      {
        id: id('habit'),
        name: 'Drink Water',
        note: 'One glass after waking up.',
        icon: 'Droplet',
        color: '#0ea5a7',
        kind: 'check',
        target: 1,
        schedule: { type: 'daily' },
        reminder: { enabled: true, time: '09:00' },
        createdAt: now,
      },
      {
        id: id('habit'),
        name: 'Read',
        note: '10 pages minimum.',
        icon: 'BookOpen',
        color: '#f59e0b',
        kind: 'count',
        target: 10,
        schedule: { type: 'daily' },
        reminder: { enabled: false, time: '20:30' },
        createdAt: now,
      },
      {
        id: id('habit'),
        name: 'Walk',
        note: 'A short outside lap.',
        icon: 'Footprints',
        color: '#22c55e',
        kind: 'check',
        target: 1,
        schedule: { type: 'daily' },
        reminder: { enabled: false, time: '18:00' },
        createdAt: now,
      },
    ],
    checkins: {},
    stats: { xp: 0, coins: 0 },
    unlockedAchievementIds: [],
    ownedRewardItemIds: [],
    selectedRewardItemId: undefined,
    activeChallenge: rollChallenge(),
    completedChallengeIds: [],
    friends: [
      { id: id('friend'), name: 'Mina', avatar: 'leaf', xp: 420, weeklyCompletions: 18 },
      { id: id('friend'), name: 'Arjun', avatar: 'astronaut', xp: 310, weeklyCompletions: 14 },
      { id: id('friend'), name: 'Zoe', avatar: 'fox', xp: 520, weeklyCompletions: 21 },
    ],
    reminderLog: {},
    ui: { toasts: [] },
  }
}

function reducer(state: AppStateV1, action: AppAction): AppStateV1 {
  switch (action.type) {
    case 'data/replace':
      return action.nextState
    case 'toast/add':
      return { ...state, ui: { ...state.ui, toasts: [action.toast, ...state.ui.toasts].slice(0, 4) } }
    case 'toast/dismiss':
      return { ...state, ui: { ...state.ui, toasts: state.ui.toasts.filter((t) => t.id !== action.toastId) } }
    case 'theme/set':
      return { ...state, theme: action.theme }
    case 'profile/set':
      return { ...state, profile: { displayName: action.displayName, avatar: action.avatar } }
    case 'habit/add':
      return { ...state, habits: [action.habit, ...state.habits] }
    case 'habit/update':
      return {
        ...state,
        habits: state.habits.map((h) => (h.id === action.habitId ? { ...h, ...action.patch } : h)),
      }
    case 'habit/delete': {
      const { [action.habitId]: _, ...rest } = state.checkins
      return { ...state, habits: state.habits.filter((h) => h.id !== action.habitId), checkins: rest }
    }
    case 'checkin/set':
      return {
        ...state,
        checkins: setCompletionMap(state.checkins, action.habitId, action.dateKey, action.value),
      }
    case 'stats/add':
      return {
        ...state,
        stats: {
          xp: Math.max(0, state.stats.xp + action.xp),
          coins: Math.max(0, state.stats.coins + action.coins),
        },
      }
    case 'achievement/unlock':
      if (state.unlockedAchievementIds.includes(action.achievementId)) return state
      return { ...state, unlockedAchievementIds: [...state.unlockedAchievementIds, action.achievementId] }
    case 'reward/buy': {
      if (state.ownedRewardItemIds.includes(action.rewardItemId)) return state
      if (state.stats.coins < action.costCoins) return state
      return {
        ...state,
        stats: { ...state.stats, coins: state.stats.coins - action.costCoins },
        ownedRewardItemIds: [...state.ownedRewardItemIds, action.rewardItemId],
      }
    }
    case 'reward/select':
      return { ...state, selectedRewardItemId: action.rewardItemId }
    case 'challenge/set':
      return { ...state, activeChallenge: action.challenge }
    case 'challenge/complete':
      return {
        ...state,
        completedChallengeIds: [...state.completedChallengeIds, action.challengeId],
        activeChallenge: undefined,
      }
    case 'friend/add':
      return { ...state, friends: [action.friend, ...state.friends] }
    case 'friend/update':
      return {
        ...state,
        friends: state.friends.map((f) => (f.id === action.friendId ? { ...f, ...action.patch } : f)),
      }
    case 'reminder/log':
      return { ...state, reminderLog: { ...state.reminderLog, [action.key]: action.at } }
    default:
      return state
  }
}

function toast(title: string, message: string | undefined, tone: 'success' | 'info' | 'warning') {
  return { id: id('toast'), title, message, tone, createdAt: Date.now() }
}

function awardForCheckin(state: AppStateV1, habit: Habit, key: string, nextValue: number): { xp: number; coins: number } {
  const prev = getCompletion(state, habit.id, key)
  if (nextValue <= prev) return { xp: 0, coins: 0 }

  const streak = habitStreak(state, habit)
  const base = habit.kind === 'check' ? 12 : 4
  const step = habit.kind === 'check' ? 1 : 1
  const gainedSteps = Math.min(nextValue, habit.kind === 'check' ? 1 : habit.target) - Math.min(prev, habit.kind === 'check' ? 1 : habit.target)
  if (gainedSteps <= 0) return { xp: 0, coins: 0 }

  const streakBonus = Math.min(12, Math.floor(streak / 3) * 2)
  const xp = (base + streakBonus) * (gainedSteps / step)
  const coins = 1 * gainedSteps
  return { xp: Math.round(xp), coins }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, null, () => loadState() ?? seedState())

  // Persist + theme
  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
  }, [state.theme])

  // Achievements + challenge completion
  useEffect(() => {
    for (const a of ACHIEVEMENTS) {
      if (state.unlockedAchievementIds.includes(a.id)) continue
      if (!a.isUnlocked(state)) continue
      dispatch({ type: 'achievement/unlock', achievementId: a.id })
      dispatch({ type: 'stats/add', xp: 0, coins: 25 })
      dispatch({ type: 'toast/add', toast: toast('Achievement Unlocked', a.title, 'success') })
    }

    if (state.activeChallenge && isChallengeActive(state)) {
      const p = challengeProgress(state)
      if (p.target > 0 && p.done >= p.target && !state.completedChallengeIds.includes(state.activeChallenge.id)) {
        dispatch({ type: 'stats/add', xp: 40, coins: state.activeChallenge.rewardCoins })
        dispatch({ type: 'challenge/complete', challengeId: state.activeChallenge.id })
        dispatch({
          type: 'toast/add',
          toast: toast('Challenge Cleared', `${state.activeChallenge.title} (+${state.activeChallenge.rewardCoins} coins)`, 'success'),
        })
      }
    }
  }, [state])

  // Reminder engine (runs while app is open)
  useEffect(() => {
    const t = setInterval(() => {
      const now = new Date()
      const key = dateKey(now)

      for (const h of dueHabitsToday(state)) {
        if (!h.reminder?.enabled) continue
        const [hh, mm] = h.reminder.time.split(':').map((x) => Number(x))
        if (!Number.isFinite(hh) || !Number.isFinite(mm)) continue
        const due = new Date(now)
        due.setHours(hh, mm, 0, 0)
        if (now.getTime() < due.getTime()) continue

        const isDone = h.kind === 'check'
          ? getCompletion(state, h.id, key) >= 1
          : getCompletion(state, h.id, key) >= h.target
        if (isDone) continue

        const logKey = `${h.id}|${key}`
        if (state.reminderLog[logKey]) continue

        dispatch({ type: 'reminder/log', key: logKey, at: Date.now() })
        dispatch({ type: 'toast/add', toast: toast('Reminder', `${h.name}: quick check-in to keep momentum.`, 'info') })

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification("rthz's Habit Quest", { body: `${h.name}: quick check-in to keep momentum.` })
          } catch {
            // ignore
          }
        }
      }
    }, 20_000)

    return () => clearInterval(t)
  }, [state])

  const actions = useMemo<AppContextValue['actions']>(() => {
    return {
      addHabit: (h) => {
        const habit: Habit = {
          ...h,
          id: id('habit'),
          createdAt: new Date().toISOString(),
        }
        dispatch({ type: 'habit/add', habit })
        dispatch({ type: 'toast/add', toast: toast('Habit Added', habit.name, 'success') })
      },

      toggleCheck: (habitId, key = dateKey(new Date())) => {
        const habit = state.habits.find((x) => x.id === habitId)
        if (!habit) return
        const d = fromDateKey(key)
        if (!isHabitDueOnDate(habit, d)) return

        const prev = getCompletion(state, habitId, key)
        const next = prev >= 1 ? 0 : 1
        dispatch({ type: 'checkin/set', habitId, dateKey: key, value: next })

        const award = awardForCheckin(state, habit, key, next)
        if (award.xp || award.coins) {
          const before = levelFromXp(state.stats.xp).level
          const after = levelFromXp(state.stats.xp + award.xp).level
          dispatch({ type: 'stats/add', ...award })
          dispatch({ type: 'toast/add', toast: toast('+XP', `+${award.xp} XP, +${award.coins} coin`, 'success') })
          if (after > before) dispatch({ type: 'toast/add', toast: toast('Level Up', `You reached level ${after}.`, 'success') })
        }
      },

      bumpCount: (habitId, delta, key = dateKey(new Date())) => {
        const habit = state.habits.find((x) => x.id === habitId)
        if (!habit || habit.kind !== 'count') return
        const d = fromDateKey(key)
        if (!isHabitDueOnDate(habit, d)) return

        const prev = getCompletion(state, habitId, key)
        const next = Math.max(0, Math.min(habit.target, prev + delta))
        dispatch({ type: 'checkin/set', habitId, dateKey: key, value: next })

        const award = awardForCheckin(state, habit, key, next)
        if (award.xp || award.coins) {
          const before = levelFromXp(state.stats.xp).level
          const after = levelFromXp(state.stats.xp + award.xp).level
          dispatch({ type: 'stats/add', ...award })
          if (delta > 0) dispatch({ type: 'toast/add', toast: toast('+XP', `+${award.xp} XP`, 'success') })
          if (after > before) dispatch({ type: 'toast/add', toast: toast('Level Up', `You reached level ${after}.`, 'success') })
        }
      },

      buyReward: (rewardItemId, costCoins) => {
        dispatch({ type: 'reward/buy', rewardItemId, costCoins })
        dispatch({ type: 'toast/add', toast: toast('Unlocked', 'Added to your inventory.', 'success') })
      },

      addFriend: (name) => {
        const friend = {
          id: id('friend'),
          name: name.trim() || 'New Rival',
          avatar: ['spark', 'leaf', 'fox', 'astronaut'][Math.floor(Math.random() * 4)],
          xp: 150 + Math.floor(Math.random() * 500),
          weeklyCompletions: 8 + Math.floor(Math.random() * 20),
        }
        dispatch({ type: 'friend/add', friend })
        dispatch({ type: 'toast/add', toast: toast('Rival Added', `${friend.name} joined your leaderboard.`, 'info') })
      },
    }
  }, [state])

  const value = useMemo<AppContextValue>(() => ({ state, dispatch, actions }), [state, actions])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
