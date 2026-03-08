import type { AppStateV1 } from './types'

const STORAGE_KEY = 'habit-quest:v1'

export function loadState(): AppStateV1 | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AppStateV1
    if (!parsed || parsed.version !== 1) return null
    return parsed
  } catch {
    return null
  }
}

export function saveState(state: AppStateV1) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota / privacy mode
  }
}

export function exportState(state: AppStateV1): string {
  return JSON.stringify(state, null, 2)
}

export function importState(raw: string): AppStateV1 {
  const parsed = JSON.parse(raw) as AppStateV1
  if (!parsed || parsed.version !== 1) {
    throw new Error('Unsupported data format')
  }
  return parsed
}
