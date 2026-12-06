import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { PageHeader, Modal, Empty } from '../components/ui.jsx'
import { formatMoney, remaining } from '../lib/utils.js'

export function CustomerForm({ initial = {}, onSubmit, submitLabel = 'Kaydet' }) {
  const [f, setF] = useState({ name: '', phone: '', note: '', ...initial })
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!f.name.trim()) return
        onSubmit({ name: f.name.trim(), phone: f.phone.trim(), note: f.note.trim() })
      }}
    >
      <div>
        <label className="label">Ad Soyad *</label>
        <input className="input" required autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      </div>
      <div>
        <label className="label">Telefon</label>
        <input className="input" type="tel" placeholder="0532 123 45 67" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      </div>
      <div>
        <label className="label">Not</label>
        <textarea className="input" rows={2} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
      </div>
      <button className="btn-primary w-full">{submitLabel}</button>
    </form>
  )
}

export default function Customers() {
  const { customers, orders, addCustomer } = useStore()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const nav = useNavigate()

  const list = customers
    .filter((c) => `${c.name} ${c.phone}`.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')))
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'))

  return (
    <>
      <PageHeader title="Müşteriler" subtitle={`${customers.length} kayıtlı müşteri`}>
        <button className="btn-primary" onClick={() => setOpen(true)}>+ Yeni Müşteri</button>
      </PageHeader>

      <input className="input mb-4 max-w-sm" placeholder="🔍 İsim veya telefon ara…" value={q} onChange={(e) => setQ(e.target.value)} />

      {list.length === 0 ? (
        <div className="card"><Empty icon="👥" text="Müşteri bulunamadı." /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const mine = orders.filter((o) => o.customerId === c.id)
            const active = mine.filter((o) => o.status !== 'teslim').length
            const debt = mine.reduce((a, o) => a + remaining(o), 0)
            return (
              <Link key={c.id} to={`/musteriler/${c.id}`} className="card block p-5 transition hover:border-brand-300 hover:shadow-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">
                    {c.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{c.name}</div>
                    <div className="text-sm text-stone-500">{c.phone || 'Telefon yok'}</div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="badge bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300">{mine.length} sipariş</span>
                  {active > 0 && <span className="badge bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300">{active} aktif</span>}
                  {debt > 0 && <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">Borç {formatMoney(debt)}</span>}
                  {c.measurements?.length > 0 && <span className="badge bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-300">📏 Ölçü var</span>}
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Yeni müşteri">
        <CustomerForm
          submitLabel="Müşteriyi ekle"
          onSubmit={(data) => {
            const c = addCustomer(data)
            setOpen(false)
            nav(`/musteriler/${c.id}`)
          }}
        />
      </Modal>
    </>
  )
}
