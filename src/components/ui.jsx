import { useEffect, useState } from 'react'

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

export function StatCard({ icon, label, value, hint, tone = 'stone' }) {
  const tones = {
    stone: 'bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-200',
    brand: 'bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200',
    red: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
    green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
    amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
  }
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${tones[tone]}`}>{icon}</div>
      <div className="min-w-0">
        <div className="text-sm text-stone-500 dark:text-stone-400">{label}</div>
        <div className="truncate text-2xl font-bold">{value}</div>
        {hint && <div className="text-xs text-stone-400">{hint}</div>}
      </div>
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={onClose}>
      <div
        className={`card max-h-[90vh] w-full overflow-y-auto p-6 ${wide ? 'max-w-2xl' : 'max-w-md'}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button className="btn-ghost px-2 py-1" onClick={onClose} aria-label="Kapat">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

/** Tarayıcı confirm() penceresi yerine iki adımlı onay butonu */
export function ConfirmButton({ onConfirm, children, confirmText = 'Emin misin?', className = 'btn-ghost text-red-600' }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 3000)
    return () => clearTimeout(t)
  }, [armed])
  return armed ? (
    <button type="button" className="btn-danger" onClick={() => { setArmed(false); onConfirm() }}>{confirmText}</button>
  ) : (
    <button type="button" className={className} onClick={() => setArmed(true)}>{children}</button>
  )
}

export function Empty({ icon = '🧵', text, children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-stone-400">
      <div className="text-4xl">{icon}</div>
      <div className="text-sm">{text}</div>
      {children}
    </div>
  )
}
