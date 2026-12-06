import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { PageHeader } from '../components/ui.jsx'
import OrderCard from '../components/OrderCard.jsx'
import { STATUSES, daysUntil } from '../lib/utils.js'

export default function Board() {
  const { orders, services, customerById, moveOrder } = useStore()
  const [q, setQ] = useState('')
  const [svc, setSvc] = useState('')
  const [range, setRange] = useState('')
  const [showDelivered, setShowDelivered] = useState(false)
  const [over, setOver] = useState(null)

  const filtered = orders.filter((o) => {
    const name = customerById(o.customerId)?.name ?? ''
    const text = `${name} ${o.description} ${o.fabric}`.toLocaleLowerCase('tr')
    if (q && !text.includes(q.toLocaleLowerCase('tr'))) return false
    if (svc && !(o.serviceIds || []).includes(svc)) return false
    if (range) {
      const d = daysUntil(o.dueDate)
      if (range === 'late' && !(d < 0 && o.status !== 'teslim')) return false
      if (range === 'week' && !(d >= 0 && d <= 7)) return false
    }
    return true
  })

  const cols = STATUSES.filter((s) => showDelivered || s.key !== 'teslim')

  return (
    <>
      <PageHeader title="Sipariş Panosu" subtitle="Kartları sürükleyip bırakarak ya da oklarla aşama değiştirebilirsin.">
        <Link to="/siparis/yeni" className="btn-primary">+ Yeni Sipariş</Link>
      </PageHeader>

      <div className="card mb-5 flex flex-wrap items-center gap-3 p-3">
        <input className="input max-w-xs" placeholder="🔍 Müşteri, iş veya kumaş ara…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input w-auto" value={svc} onChange={(e) => setSvc(e.target.value)}>
          <option value="">Tüm iş türleri</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="input w-auto" value={range} onChange={(e) => setRange(e.target.value)}>
          <option value="">Tüm tarihler</option>
          <option value="week">7 gün içinde teslim</option>
          <option value="late">Gecikenler</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={showDelivered} onChange={(e) => setShowDelivered(e.target.checked)} className="accent-brand-600" />
          Teslim edilenleri göster
        </label>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {cols.map((col) => {
          const items = filtered
            .filter((o) => o.status === col.key)
            .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
          return (
            <div
              key={col.key}
              onDragOver={(e) => { e.preventDefault(); setOver(col.key) }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                e.preventDefault()
                const id = e.dataTransfer.getData('text/plain')
                if (id) moveOrder(id, col.key)
                setOver(null)
              }}
              className={`flex w-64 shrink-0 flex-col xl:w-auto xl:min-w-[200px] xl:flex-1 rounded-2xl p-2 transition ${over === col.key ? 'bg-brand-100 dark:bg-brand-900/30' : 'bg-stone-200/60 dark:bg-stone-800/60'}`}
            >
              <div className={`mb-2 flex items-center justify-between border-b-2 px-2 pb-2 ${col.head}`}>
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} /> {col.label}
                </span>
                <span className="badge bg-white text-stone-600 dark:bg-stone-700 dark:text-stone-300">{items.length}</span>
              </div>
              <div className="flex min-h-[120px] flex-col gap-2">
                {items.map((o) => <OrderCard key={o.id} order={o} draggable />)}
                {items.length === 0 && <div className="py-6 text-center text-xs text-stone-400">Buraya bırak</div>}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
