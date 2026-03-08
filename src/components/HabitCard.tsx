import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import type { Habit } from '../app/types'
import { useApp } from '../app/store'
import { habitStreak, getCompletion } from '../app/gamification'
import { todayKey } from '../lib/dates'
import { Icon } from './Icon'
import { Button, Card } from './ui'

function scheduleLabel(h: Habit): string {
  if (h.schedule.type === 'daily') return 'Daily'
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return h.schedule.daysOfWeek.map((d) => names[d] ?? '').filter(Boolean).join(' ')
}

export function HabitCard({ habit }: { habit: Habit }) {
  const { state, actions } = useApp()
  const key = todayKey()
  const v = getCompletion(state, habit.id, key)
  const streak = habitStreak(state, habit)
  const done = habit.kind === 'check' ? v >= 1 : v >= habit.target
  const pct = habit.kind === 'check' ? (done ? 1 : 0) : Math.min(1, v / Math.max(1, habit.target))

  return (
    <Card className={clsx('p-4 transition', done ? 'border-mint/35' : 'border-line')}>
      <div className="flex items-start gap-3">
        <div
          className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-white/60"
          style={{ boxShadow: `0 10px 30px ${habit.color}22` }}
        >
          <Icon name={habit.icon as any} className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link to={`/habits/${habit.id}`} className="font-display text-lg font-semibold hover:underline">
                {habit.name}
              </Link>
              {habit.note ? <div className="mt-0.5 line-clamp-2 text-sm text-ink/65">{habit.note}</div> : null}
            </div>
            <div className="text-right">
              <div className="text-xs text-ink/55">{scheduleLabel(habit)}</div>
              <div className="mt-0.5 text-xs font-semibold text-ink/70">{streak} streak</div>
            </div>
          </div>

          <div className="mt-3">
            <div className="h-2 overflow-hidden rounded-full border border-line bg-white/50">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.round(pct * 100)}%`,
                  background: `linear-gradient(90deg, ${habit.color}, rgb(var(--c-mint)))`,
                }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-ink/60">
              <span>{habit.kind === 'check' ? (done ? 'Completed' : 'Not yet') : `${v}/${habit.target}`}</span>
              <span className="font-semibold">+XP</span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            {habit.kind === 'check' ? (
              <Button tone={done ? 'ghost' : 'primary'} onClick={() => actions.toggleCheck(habit.id)}>
                {done ? 'Undo' : 'Check In'}
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button tone="ghost" onClick={() => actions.bumpCount(habit.id, -1)}>
                  -1
                </Button>
                <Button onClick={() => actions.bumpCount(habit.id, +1)}>+1</Button>
              </div>
            )}

            <Link
              to={`/habits/${habit.id}`}
              className="rounded-xl border border-line bg-white/50 px-3 py-2 text-sm font-semibold hover:bg-white/70"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </Card>
  )
}
