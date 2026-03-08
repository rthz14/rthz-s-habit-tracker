import { useEffect } from 'react'
import { clsx } from 'clsx'
import { useApp } from '../app/store'

const TONE: Record<string, string> = {
  success: 'border-mint/40 bg-white/70',
  info: 'border-brand/40 bg-white/70',
  warning: 'border-sun/50 bg-white/70',
}

export function Toaster() {
  const { state, dispatch } = useApp()

  useEffect(() => {
    const timers = state.ui.toasts.map((t) =>
      window.setTimeout(() => dispatch({ type: 'toast/dismiss', toastId: t.id }), 4200),
    )
    return () => timers.forEach((x) => window.clearTimeout(x))
  }, [state.ui.toasts, dispatch])

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[min(520px,calc(100%-24px))] -translate-x-1/2 space-y-2">
      {state.ui.toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dispatch({ type: 'toast/dismiss', toastId: t.id })}
          className={clsx(
            'glass w-full rounded-2xl border px-4 py-3 text-left shadow-glow transition hover:brightness-[1.02]',
            TONE[t.tone],
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-display text-sm font-semibold">{t.title}</div>
              {t.message ? <div className="mt-0.5 text-sm text-ink/70">{t.message}</div> : null}
            </div>
            <div className="text-xs text-ink/45">Tap to dismiss</div>
          </div>
        </button>
      ))}
    </div>
  )
}
