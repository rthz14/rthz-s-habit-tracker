import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../app/store'
import { habitStreak, getCompletion, isHabitDueOnDate } from '../app/gamification'
import { dateKey, lastNDays } from '../lib/dates'
import { Heatmap } from '../components/Heatmap'
import { Modal } from '../components/Modal'
import { Button, Card, Input, Textarea } from '../components/ui'
import type { HabitKind, HabitSchedule } from '../app/types'

const ICONS = ['Droplet', 'BookOpen', 'Footprints', 'Brain', 'Flame', 'Sparkles']
const COLORS = ['#0ea5a7', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#a855f7']

function dayLabel(d: number) {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d] ?? String(d)
}

export function HabitDetailPage() {
  const { habitId } = useParams()
  const nav = useNavigate()
  const { state, dispatch } = useApp()

  const habit = state.habits.find((h) => h.id === habitId)

  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [kind, setKind] = useState<HabitKind>('check')
  const [target, setTarget] = useState(10)
  const [scheduleType, setScheduleType] = useState<'daily' | 'daysOfWeek'>('daily')
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5])
  const [icon, setIcon] = useState(ICONS[0])
  const [color, setColor] = useState(COLORS[0])
  const [remEnabled, setRemEnabled] = useState(false)
  const [remTime, setRemTime] = useState('09:00')

  const stats = useMemo(() => {
    if (!habit) return { streak: 0, last28: 0, dueToday: false }
    const streak = habitStreak(state, habit)
    const days = lastNDays(28)
    let last28 = 0
    for (const d of days) {
      if (!isHabitDueOnDate(habit, d)) continue
      const v = getCompletion(state, habit.id, dateKey(d))
      if (habit.kind === 'check') last28 += v >= 1 ? 1 : 0
      else last28 += Math.min(habit.target, v)
    }
    const dueToday = isHabitDueOnDate(habit, new Date())
    return { streak, last28, dueToday }
  }, [state, habit])

  if (!habit) {
    return (
      <Card className="p-6">
        <div className="font-display text-xl font-semibold">Habit not found</div>
        <div className="mt-2">
          <Link className="text-sm font-semibold underline" to="/habits">
            Back to habits
          </Link>
        </div>
      </Card>
    )
  }

  function openEdit() {
    if (!habit) return
    setName(habit.name)
    setNote(habit.note ?? '')
    setKind(habit.kind)
    setTarget(habit.target)
    setScheduleType(habit.schedule.type === 'daysOfWeek' ? 'daysOfWeek' : 'daily')
    setSelectedDays(habit.schedule.type === 'daysOfWeek' ? habit.schedule.daysOfWeek : [1, 2, 3, 4, 5])
    setIcon(habit.icon)
    setColor(habit.color)
    setRemEnabled(Boolean(habit.reminder?.enabled))
    setRemTime(habit.reminder?.time ?? '09:00')
    setOpen(true)
  }

  function save() {
    if (!habit) return
    const schedule: HabitSchedule =
      scheduleType === 'daily' ? { type: 'daily' } : { type: 'daysOfWeek', daysOfWeek: selectedDays.length ? selectedDays : [1, 2, 3, 4, 5] }
    dispatch({
      type: 'habit/update',
      habitId: habit.id,
      patch: {
        name: name.trim() || habit.name,
        note: note.trim() || undefined,
        kind,
        target: kind === 'check' ? 1 : Math.max(1, Math.min(99, target)),
        schedule,
        icon,
        color,
        reminder: { enabled: remEnabled, time: remTime },
      },
    })
    dispatch({ type: 'toast/add', toast: { id: `toast_${Date.now()}`, title: 'Saved', message: 'Habit updated.', tone: 'success', createdAt: Date.now() } })
    setOpen(false)
  }

  function remove() {
    if (!habit) return
    const ok = window.confirm('Delete this habit? This cannot be undone.')
    if (!ok) return
    dispatch({ type: 'habit/delete', habitId: habit.id })
    nav('/habits')
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-sm text-ink/60">Habit</div>
            <div className="font-display text-2xl font-bold">{habit.name}</div>
            {habit.note ? <div className="mt-1 text-sm text-ink/60">{habit.note}</div> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <div className="rounded-full border border-line bg-white/55 px-3 py-1.5 text-xs font-semibold">{stats.streak} streak</div>
              <div className="rounded-full border border-line bg-white/55 px-3 py-1.5 text-xs font-semibold">{stats.last28} in 28 days</div>
              <div className="rounded-full border border-line bg-white/55 px-3 py-1.5 text-xs font-semibold">
                {stats.dueToday ? 'Due today' : 'Not scheduled today'}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button tone="ghost" onClick={openEdit}>
              Edit
            </Button>
            <Button tone="danger" onClick={remove}>
              Delete
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="font-display text-xl font-semibold">Last 28 Days</div>
        <div className="mt-3">
          <Heatmap state={state} habit={habit} />
        </div>
        <div className="mt-3 text-sm text-ink/60">Hover squares for dates. Darker means more progress.</div>
      </Card>

      <Modal open={open} title="Edit Habit" onClose={() => setOpen(false)}>
        <div className="grid gap-3">
          <div>
            <div className="text-xs font-semibold text-ink/60">Name</div>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <div className="text-xs font-semibold text-ink/60">Note</div>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs font-semibold text-ink/60">Type</div>
              <select
                className="w-full rounded-xl border border-line bg-white/60 px-3 py-2 text-sm"
                value={kind}
                onChange={(e) => setKind(e.target.value as HabitKind)}
              >
                <option value="check">Check (done / not)</option>
                <option value="count">Count (progress)</option>
              </select>
            </div>
            <div>
              <div className="text-xs font-semibold text-ink/60">Target</div>
              <Input
                type="number"
                value={kind === 'check' ? 1 : target}
                min={1}
                max={99}
                disabled={kind === 'check'}
                onChange={(e) => setTarget(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-ink/60">Schedule</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                className={
                  scheduleType === 'daily'
                    ? 'rounded-full border border-mint/40 bg-white/70 px-3 py-1.5 text-xs font-semibold'
                    : 'rounded-full border border-line bg-white/50 px-3 py-1.5 text-xs font-semibold hover:bg-white/65'
                }
                onClick={() => setScheduleType('daily')}
                type="button"
              >
                Daily
              </button>
              <button
                className={
                  scheduleType === 'daysOfWeek'
                    ? 'rounded-full border border-mint/40 bg-white/70 px-3 py-1.5 text-xs font-semibold'
                    : 'rounded-full border border-line bg-white/50 px-3 py-1.5 text-xs font-semibold hover:bg-white/65'
                }
                onClick={() => setScheduleType('daysOfWeek')}
                type="button"
              >
                Days of Week
              </button>
            </div>
            {scheduleType === 'daysOfWeek' ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {Array.from({ length: 7 }).map((_, i) => {
                  const active = selectedDays.includes(i)
                  return (
                    <button
                      key={i}
                      type="button"
                      className={
                        active
                          ? 'rounded-full border border-brand/40 bg-white/70 px-3 py-1.5 text-xs font-semibold'
                          : 'rounded-full border border-line bg-white/50 px-3 py-1.5 text-xs font-semibold hover:bg-white/65'
                      }
                      onClick={() => setSelectedDays((prev: number[]) => (prev.includes(i) ? prev.filter((x: number) => x !== i) : [...prev, i]))}
                    >
                      {dayLabel(i)}
                    </button>
                  )
                })}
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs font-semibold text-ink/60">Icon</div>
              <select
                className="w-full rounded-xl border border-line bg-white/60 px-3 py-2 text-sm"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
              >
                {ICONS.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="text-xs font-semibold text-ink/60">Accent</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={
                      c === color
                        ? 'h-8 w-8 rounded-xl border-2 border-ink/70'
                        : 'h-8 w-8 rounded-xl border border-line hover:brightness-[1.02]'
                    }
                    style={{ background: c }}
                    onClick={() => setColor(c)}
                    aria-label={`Select ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white/50 p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Reminders</div>
                <div className="text-xs text-ink/60">In-app + optional browser notification.</div>
              </div>
              <input type="checkbox" checked={remEnabled} onChange={(e) => setRemEnabled(e.target.checked)} />
            </div>
            {remEnabled ? (
              <div className="mt-2">
                <Input type="time" value={remTime} onChange={(e) => setRemTime(e.target.value)} />
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button tone="ghost" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={save}>
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
