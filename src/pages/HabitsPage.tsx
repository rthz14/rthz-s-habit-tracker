import { useMemo, useState } from 'react'
import { useApp } from '../app/store'
import type { HabitKind, HabitSchedule } from '../app/types'
import { HabitCard } from '../components/HabitCard'
import { Modal } from '../components/Modal'
import { Card, Button, Input, Textarea } from '../components/ui'

const ICONS = ['Droplet', 'BookOpen', 'Footprints', 'Brain', 'Flame', 'Sparkles']
const COLORS = ['#0ea5a7', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#a855f7']

function dayLabel(d: number) {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d] ?? String(d)
}

export function HabitsPage() {
  const { state, actions } = useApp()
  const [open, setOpen] = useState(false)

  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [kind, setKind] = useState<HabitKind>('check')
  const [target, setTarget] = useState(10)
  const [scheduleType, setScheduleType] = useState<'daily' | 'daysOfWeek'>('daily')
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5])
  const [icon, setIcon] = useState(ICONS[0])
  const [color, setColor] = useState(COLORS[0])
  const [remEnabled, setRemEnabled] = useState(false)
  const [remTime, setRemTime] = useState('09:00')

  const habits = useMemo(() => state.habits.filter((h) => !h.archived), [state.habits])

  function reset() {
    setName('')
    setNote('')
    setKind('check')
    setTarget(10)
    setScheduleType('daily')
    setDays([1, 2, 3, 4, 5])
    setIcon(ICONS[0])
    setColor(COLORS[0])
    setRemEnabled(false)
    setRemTime('09:00')
  }

  function submit() {
    const trimmed = name.trim()
    if (!trimmed) return
    const schedule: HabitSchedule =
      scheduleType === 'daily' ? { type: 'daily' } : { type: 'daysOfWeek', daysOfWeek: days.length ? days : [1, 2, 3, 4, 5] }

    actions.addHabit({
      name: trimmed,
      note: note.trim() || undefined,
      icon,
      color,
      kind,
      target: kind === 'check' ? 1 : Math.max(1, Math.min(99, target)),
      schedule,
      reminder: { enabled: remEnabled, time: remTime },
      archived: false,
    })
    setOpen(false)
    reset()
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-display text-2xl font-bold">Habits</div>
            <div className="mt-1 text-sm text-ink/60">Personalized quests you can actually keep.</div>
          </div>
          <Button onClick={() => setOpen(true)}>New Habit</Button>
        </div>
      </Card>

      <div className="grid gap-3">
        {habits.map((h) => (
          <HabitCard key={h.id} habit={h} />
        ))}
      </div>

      <Modal open={open} title="Create Habit" onClose={() => setOpen(false)}>
        <div className="grid gap-3">
          <div>
            <div className="text-xs font-semibold text-ink/60">Name</div>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Stretch for 2 minutes" />
          </div>

          <div>
            <div className="text-xs font-semibold text-ink/60">Note (optional)</div>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Why this matters / how to make it easy" />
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
                  const active = days.includes(i)
                  return (
                    <button
                      key={i}
                      type="button"
                      className={
                        active
                          ? 'rounded-full border border-brand/40 bg-white/70 px-3 py-1.5 text-xs font-semibold'
                          : 'rounded-full border border-line bg-white/50 px-3 py-1.5 text-xs font-semibold hover:bg-white/65'
                      }
                      onClick={() => setDays((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))}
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
                <div className="text-xs text-ink/60">Works while the app is open; optional browser notifications.</div>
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
            <Button tone="ghost" onClick={() => setOpen(false)} type="button">
              Cancel
            </Button>
            <Button onClick={submit} type="button">
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
