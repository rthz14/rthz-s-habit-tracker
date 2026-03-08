import { NavLink, useLocation } from 'react-router-dom'
import { clsx } from 'clsx'
import { useMemo, useEffect, useState } from 'react'
import { useApp } from '../app/store'
import { levelFromXp, xpForLevel } from '../app/gamification'
import { pickMotivation } from '../data/messages'
import { Icon } from './Icon'
import { Card, Pill } from './ui'
import { Moon, Sun } from 'lucide-react'

const LINKS = [
  { to: '/', label: 'Dashboard', icon: 'Home' as const },
  { to: '/habits', label: 'Habits', icon: 'Trophy' as const },
  { to: '/social', label: 'Social', icon: 'Users' as const },
  { to: '/rewards', label: 'Rewards', icon: 'Gift' as const },
  { to: '/settings', label: 'Settings', icon: 'Settings' as const },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const { state } = useApp()
  const loc = useLocation()

  const level = useMemo(() => levelFromXp(state.stats.xp), [state.stats.xp])
  const base = xpForLevel(level.level)
  const pct = (level.nextAt - base) <= 0 ? 0 : Math.min(1, level.intoLevel / (level.nextAt - base))
  const motivation = useMemo(() => pickMotivation(state), [state])

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark'
    }
    return false
  })

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  function toggleDarkMode() {
    setIsDark(!isDark)
  }

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 opacity-[0.35]">
        <div className="subtle-grid absolute inset-0" />
      </div>

      <button
        onClick={toggleDarkMode}
        className="fixed right-4 top-4 z-50 rounded-xl border border-line bg-white/80 p-2.5 shadow-card hover:bg-white/90 dark:bg-slate-800/80 dark:hover:bg-slate-800"
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-slate-600" />}
      </button>

      <div className="mx-auto max-w-6xl px-3 pb-10 pt-14 sm:px-6 sm:pt-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr] lg:gap-6">
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <Card className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-display text-lg font-semibold">rthz's Habit Quest</div>
                  <div className="text-sm text-ink/60">{state.profile.displayName}</div>
                </div>
                <div className="rounded-2xl border border-line bg-white/55 px-3 py-2 text-center">
                  <div className="text-xs text-ink/55">Level</div>
                  <div className="font-display text-lg font-bold">{level.level}</div>
                </div>
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-ink/55">
                  <span>XP</span>
                  <span>
                    {state.stats.xp} / {level.nextAt}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full border border-line bg-white/50">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,rgb(var(--c-sun)),rgb(var(--c-mint)))]"
                    style={{ width: `${Math.round(pct * 100)}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Pill label="Coins" value={String(state.stats.coins)} />
                <Pill label="Theme" value={state.theme} />
              </div>

              <div className="mt-4 grid gap-1.5">
                {LINKS.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    className={({ isActive }) =>
                      clsx(
                        'flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition',
                        isActive
                          ? 'border-mint/40 bg-white/70 shadow-glow'
                          : 'border-line bg-white/45 hover:bg-white/60',
                      )
                    }
                  >
                    <Icon name={l.icon} className="h-4 w-4" />
                    <span>{l.label}</span>
                    {loc.pathname === l.to ? <Icon name="ChevronRight" className="ml-auto h-4 w-4 opacity-60" /> : null}
                  </NavLink>
                ))}
              </div>
            </Card>

            <Card className="mt-4 hidden p-4 lg:block">
              <div className="text-sm font-semibold text-ink/70">Motivation</div>
              <div className="mt-2 font-display text-balance text-lg">{motivation}</div>
              <div className="mt-3 text-sm text-ink/60">
                Tip: If it is hard to start, shrink the habit until it is easy to repeat.
              </div>
            </Card>
          </aside>

          <main>
            <div className="lg:hidden">
              <Card className="p-4">
                <div className="font-display text-lg font-semibold">{motivation}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Pill label="Level" value={String(level.level)} />
                  <Pill label="XP" value={String(state.stats.xp)} />
                  <Pill label="Coins" value={String(state.stats.coins)} />
                </div>
              </Card>
            </div>

            <div className="mt-4 lg:mt-0">{children}</div>
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden glass border-t border-line">
        <div className="flex items-center justify-around py-2">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition',
                  isActive ? 'text-brand' : 'text-ink/60'
                )
              }
            >
              <Icon name={l.icon} className="h-5 w-5" />
              <span className="text-xs font-medium">{l.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
