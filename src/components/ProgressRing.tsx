import { clsx } from 'clsx'

export function ProgressRing({
  value,
  size = 92,
  stroke = 10,
  className,
  label,
}: {
  value: number // 0..1
  size?: number
  stroke?: number
  className?: string
  label?: string
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const p = Math.max(0, Math.min(1, value))
  const dash = c * (1 - p)

  return (
    <div className={clsx('relative', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(225,231,239,.85)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={dash}
        />
        <defs>
          <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgb(var(--c-sun))" />
            <stop offset="100%" stopColor="rgb(var(--c-mint))" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="font-display text-2xl font-bold">{Math.round(p * 100)}%</div>
          {label ? <div className="mt-0.5 text-xs text-ink/60">{label}</div> : null}
        </div>
      </div>
    </div>
  )
}
