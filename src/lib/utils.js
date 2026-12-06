export const STATUSES = [
  { key: 'alindi', label: 'Alındı', dot: 'bg-sky-500', head: 'border-sky-400' },
  { key: 'kesim', label: 'Kesimde', dot: 'bg-violet-500', head: 'border-violet-400' },
  { key: 'dikim', label: 'Dikiliyor', dot: 'bg-amber-500', head: 'border-amber-400' },
  { key: 'prova', label: 'Prova', dot: 'bg-pink-500', head: 'border-pink-400' },
  { key: 'hazir', label: 'Hazır', dot: 'bg-emerald-500', head: 'border-emerald-400' },
  { key: 'teslim', label: 'Teslim edildi', dot: 'bg-stone-400', head: 'border-stone-400' },
]

export const statusInfo = (key) => STATUSES.find((s) => s.key === key) ?? STATUSES[0]

export const MEASUREMENT_FIELDS = [
  { key: 'chest', label: 'Göğüs' },
  { key: 'waist', label: 'Bel' },
  { key: 'hip', label: 'Basen' },
  { key: 'shoulder', label: 'Omuz' },
  { key: 'sleeve', label: 'Kol boyu' },
  { key: 'height', label: 'Boy' },
  { key: 'inseam', label: 'İç bacak' },
]

export const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

export const todayISO = () => toISO(new Date())

export function toISO(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(iso, n) {
  const d = iso ? new Date(iso + 'T00:00:00') : new Date()
  d.setDate(d.getDate() + n)
  return toISO(d)
}

export function daysUntil(iso) {
  if (!iso) return null
  const a = new Date(todayISO() + 'T00:00:00')
  const b = new Date(iso + 'T00:00:00')
  return Math.round((b - a) / 86400000)
}

export const formatDate = (iso) =>
  iso ? new Date(iso + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export const formatMoney = (n) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(Number(n) || 0)

export const remaining = (o) => Math.max(0, (Number(o.totalPrice) || 0) - (Number(o.deposit) || 0))

/** Teslim tarihine göre aciliyet rozeti */
export function urgency(order) {
  if (order.status === 'teslim') return null
  const d = daysUntil(order.dueDate)
  if (d === null) return null
  if (d < 0) return { label: `${-d} gün gecikti`, cls: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' }
  if (d === 0) return { label: 'Bugün teslim', cls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' }
  if (d <= 2) return { label: `${d} gün kaldı`, cls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' }
  return { label: `${d} gün kaldı`, cls: 'bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300' }
}

/** Türkiye numarasını wa.me formatına çevirir: 0532... -> 90532... */
export function waPhone(phone = '') {
  let p = phone.replace(/\D/g, '')
  if (p.startsWith('0')) p = '90' + p.slice(1)
  else if (p.length === 10 && p.startsWith('5')) p = '90' + p
  return p
}

export function whatsappLink(order, customer, shopName = 'Terzimiz') {
  const rest = remaining(order)
  const msg =
    `Merhaba ${customer?.name ?? ''}, ${shopName} olarak siparişinizin (${order.description || 'siparişiniz'}) hazır olduğunu bildirmek isteriz. ` +
    (rest > 0 ? `Kalan ödemeniz ${formatMoney(rest)}. ` : '') +
    'Uygun olduğunuz zaman teslim alabilirsiniz. İyi günler dileriz!'
  return `https://wa.me/${waPhone(customer?.phone)}?text=${encodeURIComponent(msg)}`
}
