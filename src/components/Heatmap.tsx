import { clsx } from 'clsx'
import type { Habit } from '../app/types'
import type { DateKey } from '../lib/dates'
import { dateKey, lastNDays } from '../lib/dates'
import { getCompletion, isHabitDueOnDate } from '../app/gamification'
import type { AppStateV1 } from '../app/types'

function shade(p: number): string {
  const a = Math.max(0.08, Math.min(0.95, p))
  return `rgb(var(--c-mint) / ${a})`
}

export function Heatmap({
  state,
  habit,
  days = 28,
  className,
}: {
  state: AppStateV1
  habit: Habit
  days?: number
  className?: string
}) {
  const arr = lastNDays(days)
  return (
    <div className={clsx('grid grid-cols-7 gap-1', className)}>
      {arr.map((d) => {
        const due = isHabitDueOnDate(habit, d)
        const key: DateKey = dateKey(d)
        const v = getCompletion(state, habit.id, key)
        const p = habit.kind === 'check' ? (v >= 1 ? 0.85 : 0) : Math.min(1, v / Math.max(1, habit.target))
        const bg = !due ? 'rgb(var(--c-line) / 0.25)' : p === 0 ? 'rgb(var(--c-line) / 0.55)' : shade(0.25 + 0.65 * p)
        return (
          <div
            key={key}
            title={`${key} ${due ? '' : '(not scheduled)'} ${v ? `- ${v}` : ''}`.trim()}
            className="h-4 w-4 rounded-[6px] border border-line/60"
            style={{ background: bg }}
          />
        )
      })}
    </div>
  )
}
