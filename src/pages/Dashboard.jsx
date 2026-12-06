import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useStore } from '../lib/store.jsx'
import { PageHeader, StatCard, Empty } from '../components/ui.jsx'
import { addDays, daysUntil, formatDate, formatMoney, remaining, statusInfo, todayISO } from '../lib/utils.js'

export default function Dashboard() {
  const { orders, customerById, settings } = useStore()
  const today = todayISO()
  const tomorrow = addDays(today, 1)

  const active = orders.filter((o) => o.status !== 'teslim')
  const dueThisWeek = active.filter((o) => { const d = daysUntil(o.dueDate); return d !== null && d >= 0 && d <= 7 })
  const late = active.filter((o) => daysUntil(o.dueDate) < 0)
  const month = today.slice(0, 7)
  const monthRevenue = orders
    .filter((o) => o.status === 'teslim' && (o.deliveredAt || '').startsWith(month))
    .reduce((a, o) => a + (Number(o.totalPrice) || 0), 0)

  // Bugün / yarın randevuları
  const events = []
  active.forEach((o) => {
    if (o.dueDate === today || o.dueDate === tomorrow) events.push({ o, type: 'Teslim', date: o.dueDate })
    if (o.fittingDate === today || o.fittingDate === tomorrow) events.push({ o, type: 'Prova', date: o.fittingDate })
  })
  events.sort((a, b) => a.date.localeCompare(b.date))

  const unpaid = orders.filter((o) => remaining(o) > 0).sort((a, b) => remaining(b) - remaining(a))
  const totalUnpaid = unpaid.reduce((a, o) => a + remaining(o), 0)

  // Son 6 ayın cirosu (teslim edilen siparişler)
  const chart = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - (5 - i))
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    return {
      ay: d.toLocaleDateString('tr-TR', { month: 'short' }),
      ciro: orders
        .filter((o) => o.status === 'teslim' && (o.deliveredAt || '').startsWith(key))
        .reduce((a, o) => a + (Number(o.totalPrice) || 0), 0),
    }
  })

  return (
    <>
      <PageHeader title={`Merhaba, ${settings.shopName} 👋`} subtitle={new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}>
        <Link to="/siparis/yeni" className="btn-primary">+ Yeni Sipariş</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="🧵" label="Aktif sipariş" value={active.length} tone="brand" />
        <StatCard icon="📅" label="Bu hafta teslim" value={dueThisWeek.length} tone="amber" />
        <StatCard icon="⏰" label="Geciken" value={late.length} tone={late.length ? 'red' : 'stone'} />
        <StatCard icon="💰" label="Bu ayki ciro" value={formatMoney(monthRevenue)} tone="green" hint="Teslim edilen siparişler" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Bugün ve yarın</h2>
          {events.length === 0 ? (
            <Empty icon="☕" text="Bugün ve yarın için prova ya da teslim yok." />
          ) : (
            <ul className="divide-y divide-stone-100 dark:divide-stone-700">
              {events.map(({ o, type, date }) => (
                <li key={o.id + type} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <Link to={`/siparis/${o.id}`} className="font-medium hover:text-brand-600">{customerById(o.customerId)?.name}</Link>
                    <div className="truncate text-xs text-stone-500">{o.description}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className={`badge ${type === 'Prova' ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-300' : 'bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300'}`}>{type}</span>
                    <span className="text-xs text-stone-500">{date === today ? 'Bugün' : 'Yarın'}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-semibold">Kalan ödemeler</h2>
            <span className="text-sm font-semibold text-amber-600">{formatMoney(totalUnpaid)}</span>
          </div>
          {unpaid.length === 0 ? (
            <Empty icon="✅" text="Bekleyen ödeme yok." />
          ) : (
            <ul className="divide-y divide-stone-100 dark:divide-stone-700">
              {unpaid.slice(0, 6).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <Link to={`/siparis/${o.id}`} className="font-medium hover:text-brand-600">{customerById(o.customerId)?.name}</Link>
                    <div className="truncate text-xs text-stone-500">
                      {statusInfo(o.status).label} · Kapora {formatMoney(o.deposit)} / {formatMoney(o.totalPrice)}
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold text-amber-600">{formatMoney(remaining(o))}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-6 p-5">
        <h2 className="mb-4 font-semibold">Aylık ciro (son 6 ay)</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart} margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#a8a29e55" />
              <XAxis dataKey="ay" tick={{ fill: '#a8a29e', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#a8a29e', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toLocaleString('tr-TR')} bin ₺` : `${v} ₺`)} width={80} />
              <Tooltip formatter={(v) => [formatMoney(v), 'Ciro']} cursor={{ fill: '#da635222' }} />
              <Bar dataKey="ciro" fill="#da6352" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {late.length > 0 && (
        <section className="card mt-6 border-red-200 p-5 dark:border-red-900">
          <h2 className="mb-3 font-semibold text-red-600">⏰ Geciken siparişler</h2>
          <ul className="space-y-1 text-sm">
            {late.map((o) => (
              <li key={o.id}>
                <Link to={`/siparis/${o.id}`} className="hover:text-brand-600">
                  <b>{customerById(o.customerId)?.name}</b> – {o.description} (teslim: {formatDate(o.dueDate)})
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
