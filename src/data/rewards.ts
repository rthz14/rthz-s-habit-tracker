import type { ThemeId } from '../app/types'

export type RewardKind = 'theme' | 'avatar'

export type RewardItem = {
  id: string
  kind: RewardKind
  name: string
  description: string
  costCoins: number
  theme?: ThemeId
  avatar?: string
}

export const REWARD_ITEMS: RewardItem[] = [
  {
    id: 'theme_forest',
    kind: 'theme',
    name: 'Forest Glass',
    description: 'A calm green palette with crisp highlights.',
    costCoins: 120,
    theme: 'forest',
  },
  {
    id: 'theme_studio',
    kind: 'theme',
    name: 'Studio Blue',
    description: 'Bold blue energy with a clean workspace feel.',
    costCoins: 120,
    theme: 'studio',
  },
  {
    id: 'avatar_fox',
    kind: 'avatar',
    name: 'Fox Runner',
    description: 'Quick feet. Quiet confidence.',
    costCoins: 60,
    avatar: 'fox',
  },
  {
    id: 'avatar_astronaut',
    kind: 'avatar',
    name: 'Tiny Astronaut',
    description: 'Small steps. Big orbit.',
    costCoins: 80,
    avatar: 'astronaut',
  },
]

export const AVATAR_CHOICES: { id: string; label: string }[] = [
  { id: 'spark', label: 'Spark' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'fox', label: 'Fox' },
  { id: 'astronaut', label: 'Astronaut' },
]
