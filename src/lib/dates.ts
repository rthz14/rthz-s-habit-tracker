import { addDays, format, isSameDay, parseISO, startOfDay, subDays } from 'date-fns'

export type DateKey = string // yyyy-MM-dd

export function dateKey(d: Date): DateKey {
  return format(d, 'yyyy-MM-dd')
}

export function todayKey(): DateKey {
  return dateKey(new Date())
}

export function fromDateKey(key: DateKey): Date {
  // parseISO interprets as local time when only a date is provided.
  return startOfDay(parseISO(key))
}

export function isToday(d: Date): boolean {
  return isSameDay(d, new Date())
}

export function lastNDays(n: number, end: Date = new Date()): Date[] {
  const out: Date[] = []
  const endDay = startOfDay(end)
  for (let i = n - 1; i >= 0; i -= 1) {
    out.push(subDays(endDay, i))
  }
  return out
}

export function addDaysSafe(d: Date, days: number): Date {
  return addDays(d, days)
}
