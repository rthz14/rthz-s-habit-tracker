import { useMemo } from 'react'
import { useApp } from '../app/store'
import { challengeProgress, isChallengeActive, todayProgress, weeklyCompletions } from '../app/gamification'
import { Card, Button } from '../components/ui'
import { ProgressRing } from '../components/ProgressRing'
import { HabitCard } from '../components/HabitCard'
import { rollChallenge } from '../data/challenges'
import { ACHIEVEMENTS } from '../data/achievements'

export function DashboardPage() {
  const { state, dispatch } = useApp()
  const today = useMemo(() => todayProgress(state), [state])
  const weekly = useMemo(() => weeklyCompletions(state), [state])

  const active = state.activeChallenge && isChallengeActive(state)
  const p = useMemo(() => (active ? challengeProgress(state) : { done: 0, target: 0 }), [state, active])

  const dueToday = useMemo(() => {
    const now = new Date()
    return state.habits.filter((h) => !h.archived && (h.schedule.type === 'daily' || (h.schedule.type === 'daysOfWeek' && h.schedule.daysOfWeek.includes(now.getDay()))))
  }, [state.habits])

  const unlocked = new Set(state.unlockedAchievementIds)
  const nextAchievement = ACHIEVEMENTS.find((a) => !unlocked.has(a.id))

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <Card className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-display text-2xl font-bold">Today's Quests</div>
              <div className="mt-1 text-sm text-ink/60">
                Progress: {today.done}/{today.total} habits. Weekly completions: {weekly}.
              </div>
            </div>
            <ProgressRing value={today.total === 0 ? 0 : today.done / today.total} label="Today" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-display text-xl font-semibold">Weekly Challenge</div>
              <div className="mt-1 text-sm text-ink/60">
                {active && state.activeChallenge ? state.activeChallenge.description : 'No active challenge. Start one to earn coins.'}
              </div>
            </div>
            <Button
              tone="ghost"
              onClick={() => dispatch({ type: 'challenge/set', challenge: rollChallenge() })}
              title="Roll a new challenge"
            >
              Reroll
            </Button>
          </div>

          {active && state.activeChallenge ? (
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-ink/55">
                <span>
                  {p.done}/{p.target} completions
                </span>
                <span className="font-semibold">Reward: {state.activeChallenge.rewardCoins} coins</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full border border-line bg-white/50">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,rgb(var(--c-brand)),rgb(var(--c-sun)))]"
                  style={{ width: `${Math.min(100, Math.round((p.done / Math.max(1, p.target)) * 100))}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="mt-3 text-sm text-ink/60">Add a few habits to make challenges meaningful.</div>
          )}

          {nextAchievement ? (
            <div className="mt-4 rounded-2xl border border-line bg-white/55 p-3">
              <div className="text-xs font-semibold text-ink/60">Next achievement</div>
              <div className="mt-1 font-display text-lg font-semibold">{nextAchievement.title}</div>
              <div className="mt-0.5 text-sm text-ink/60">{nextAchievement.description}</div>
            </div>
          ) : null}
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <div className="font-display text-xl font-semibold">Due Today</div>
        <div className="text-sm text-ink/60">Small steps, repeated.</div>
      </div>

      {dueToday.length === 0 ? (
        <Card className="p-6">
          <div className="font-display text-xl font-semibold">No habits yet</div>
          <div className="mt-1 text-sm text-ink/60">Create your first habit in the Habits tab, then come back to start the quest.</div>
        </Card>
      ) : (
        <div className="grid gap-3">
          {dueToday.map((h) => (
            <HabitCard key={h.id} habit={h} />
          ))}
        </div>
      )}
    </div>
  )
}
