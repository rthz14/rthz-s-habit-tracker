import { clsx } from 'clsx'
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

export function Card(props: HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props
  return <div className={clsx('glass rounded-xl2 shadow-card', className)} {...rest} />
}

export function Button(props: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary' | 'ghost' | 'danger'; size?: 'sm' | 'md' }) {
  const { className, tone = 'primary', size = 'md', ...rest } = props
  const sizes: Record<string, string> = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-3.5 py-2 text-sm',
  }
  const base =
    `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:translate-y-[1px] disabled:opacity-50 disabled:pointer-events-none ${sizes[size]}`
  const tones: Record<string, string> = {
    primary:
      'bg-[linear-gradient(90deg,rgb(var(--c-brand)),rgb(var(--c-mint)))] text-white shadow-glow bg-[length:180%_180%] animate-shimmer hover:brightness-[1.02]',
    ghost: 'bg-white/40 hover:bg-white/60 border border-line text-ink',
    danger: 'bg-rose text-white hover:brightness-[1.02] shadow-glow',
  }
  return <button className={clsx(base, tones[tone], className)} {...rest} />
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...rest } = props
  return (
    <input
      className={clsx(
        'w-full rounded-xl border border-line bg-white/60 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-mint/20',
        className,
      )}
      {...rest}
    />
  )
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className, ...rest } = props
  return (
    <textarea
      className={clsx(
        'w-full rounded-xl border border-line bg-white/60 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-mint/20',
        className,
      )}
      {...rest}
    />
  )
}

export function Pill({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-line bg-white/55 px-3 py-1.5 text-xs">
      <span className="text-ink/60">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  )
}
