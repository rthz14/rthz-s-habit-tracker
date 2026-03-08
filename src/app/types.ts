export type ThemeId = 'sunrise' | 'forest' | 'studio'

export type HabitKind = 'check' | 'count'
export type HabitSchedule =
  | { type: 'daily' }
  | { type: 'daysOfWeek'; daysOfWeek: number[] } // 0=Sun..6=Sat

export type Habit = {
  id: string
  name: string
  note?: string
  icon: string
  color: string
  kind: HabitKind
  target: number
  schedule: HabitSchedule
  reminder?: { enabled: boolean; time: string } // HH:mm
  createdAt: string
  archived?: boolean
}

export type Friend = {
  id: string
  name: string
  avatar: string
  xp: number
  weeklyCompletions: number
}

export type Challenge = {
  id: string
  title: string
  description: string
  targetCompletions: number
  rewardCoins: number
  rewardBadgeId: string
  startedAt: string
  durationDays: number
}

export type ToastTone = 'success' | 'info' | 'warning'
export type Toast = {
  id: string
  title: string
  message?: string
  tone: ToastTone
  createdAt: number
}

export type AppStateV1 = {
  version: 1
  theme: ThemeId
  profile: { displayName: string; avatar: string }

  habits: Habit[]

  // habitId -> dateKey -> count (0/1 for check)
  checkins: Record<string, Record<string, number>>

  stats: { xp: number; coins: number }

  unlockedAchievementIds: string[]
  ownedRewardItemIds: string[]
  selectedRewardItemId?: string

  activeChallenge?: Challenge
  completedChallengeIds: string[]

  friends: Friend[]

  // habitId|dateKey -> last-notified epoch ms
  reminderLog: Record<string, number>

  ui: { toasts: Toast[] }
}

export type AppAction =
  | { type: 'toast/add'; toast: Toast }
  | { type: 'toast/dismiss'; toastId: string }
  | { type: 'theme/set'; theme: ThemeId }
  | { type: 'profile/set'; displayName: string; avatar: string }
  | { type: 'habit/add'; habit: Habit }
  | { type: 'habit/update'; habitId: string; patch: Partial<Habit> }
  | { type: 'habit/delete'; habitId: string }
  | { type: 'checkin/set'; habitId: string; dateKey: string; value: number }
  | { type: 'stats/add'; xp: number; coins: number }
  | { type: 'achievement/unlock'; achievementId: string }
  | { type: 'reward/buy'; rewardItemId: string; costCoins: number }
  | { type: 'reward/select'; rewardItemId?: string }
  | { type: 'challenge/set'; challenge?: Challenge }
  | { type: 'challenge/complete'; challengeId: string }
  | { type: 'friend/add'; friend: Friend }
  | { type: 'friend/update'; friendId: string; patch: Partial<Friend> }
  | { type: 'reminder/log'; key: string; at: number }
  | { type: 'data/replace'; nextState: AppStateV1 }
