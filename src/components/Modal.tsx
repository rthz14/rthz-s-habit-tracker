import { X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { clsx } from 'clsx'

export function Modal({
  open,
  title,
  onClose,
  children,
  className,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
  className?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/25" onClick={onClose} />
      <div className="absolute inset-0 flex items-end justify-center p-3 sm:items-center">
        <div className={clsx('glass w-full max-w-lg animate-pop rounded-2xl p-4 shadow-glow', className)}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-lg font-semibold">{title}</div>
              <div className="text-sm text-ink/60">Make it simple. Make it repeatable.</div>
            </div>
            <button
              className="rounded-xl border border-line bg-white/50 p-2 hover:bg-white/70"
              aria-label="Close"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
