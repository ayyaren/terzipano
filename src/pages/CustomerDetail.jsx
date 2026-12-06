import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { PageHeader, Modal, ConfirmButton, Empty } from '../components/ui.jsx'
import { CustomerForm } from './Customers.jsx'
import { MEASUREMENT_FIELDS, formatDate, formatMoney, remaining, statusInfo, todayISO } from '../lib/utils.js'

function MeasurementForm({ last, onSubmit }) {
  const [f, setF] = useState(() => {
    const init = { date: todayISO() }
    MEASUREMENT_FIELDS.forEach(({ key }) => { init[key] = last?.[key] ?? '' })
    return init
  })
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const m = { date: f.date }
        MEASUREMENT_FIELDS.forEach(({ key }) => { m[key] = f[key] === '' ? null : Number(f[key]) })
        onSubmit(m)
      }}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-4">
          <label className="label">Ölçü tarihi</label>
          <input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        </div>
        {MEASUREMENT_FIELDS.map(({ key, label }) => (
          <div key={key}>
            <label className="label">{label} (cm)</label>
            <input type="number" step="0.5" min="0" className="input" value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
          </div>
        ))}
      </div>
      {last && <p className="mt-3 text-xs text-stone-500">Alanlar son ölçülerle dolduruldu, sadece değişenleri güncelle.</p>}
      <button className="btn-primary mt-4 w-full">Ölçüyü kaydet</button>
    </form>
  )
}

export default function CustomerDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { customerById, orders, updateCustomer, deleteCustomer, addMeasurement, deleteMeasurement } = useStore()
  const c = customerById(id)
  const [edit, setEdit] = useState(false)
  const [measure, setMeasure] = useState(false)

  if (!c) {
    return (
      <div className="card">
        <Empty icon="🤷" text="Müşteri bulunamadı."><Link to="/musteriler" className="btn-secondary">Müşterilere dön</Link></Empty>
      </div>
    )
  }

  const ms = [...(c.measurements || [])].map((m, i) => ({ ...m, _i: i })).sort((a, b) => b.date.localeCompare(a.date))
  const latest = ms[0]
  const previous = ms[1]
  const mine = orders.filter((o) => o.customerId === c.id).sort((a, b) => (b.orderDate || '').localeCompare(a.orderDate || ''))
  const totalSpent = mine.reduce((a, o) => a + (Number(o.totalPrice) || 0), 0)
  const debt = mine.reduce((a, o) => a + remaining(o), 0)

  return (
    <>
      <Link to="/musteriler" className="mb-3 inline-block text-sm text-stone-500 hover:text-brand-600">← Müşteriler</Link>
      <PageHeader title={c.name} subtitle={[c.phone, c.note].filter(Boolean).join(' · ') || 'Ek bilgi yok'}>
        <Link to={`/siparis/yeni?musteri=${c.id}`} className="btn-primary">+ Sipariş</Link>
        <button className="btn-secondary" onClick={() => setEdit(true)}>Düzenle</button>
        <ConfirmButton confirmText="Müşteri ve siparişleri silinsin mi?" onConfirm={() => { deleteCustomer(c.id); nav('/musteriler') }}>Sil</ConfirmButton>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-4"><div className="text-sm text-stone-500">Toplam sipariş</div><div className="text-xl font-bold">{mine.length}</div></div>
        <div className="card p-4"><div className="text-sm text-stone-500">Toplam harcama</div><div className="text-xl font-bold">{formatMoney(totalSpent)}</div></div>
        <div className="card p-4"><div className="text-sm text-stone-500">Kalan borç</div><div className={`text-xl font-bold ${debt ? 'text-amber-600' : ''}`}>{formatMoney(debt)}</div></div>
      </div>

      <section className="card mb-6 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">📏 Ölçü kartı</h2>
          <button className="btn-secondary" onClick={() => setMeasure(true)}>+ Yeni ölçü</button>
        </div>
        {!latest ? (
          <Empty icon="📏" text="Henüz ölçü alınmamış." />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {MEASUREMENT_FIELDS.map(({ key, label }) => {
                const v = latest[key]
                const p = previous?.[key]
                const diff = v != null && p != null ? v - p : null
                return (
                  <div key={key} className="rounded-xl bg-stone-50 p-3 text-center dark:bg-stone-900">
                    <div className="text-xs text-stone-500">{label}</div>
                    <div className="text-lg font-bold">{v ?? '—'}</div>
                    {diff ? (
                      <div className={`text-xs ${diff > 0 ? 'text-amber-600' : 'text-sky-600'}`}>{diff > 0 ? '▲' : '▼'} {Math.abs(diff)} cm</div>
                    ) : (
                      <div className="text-xs text-stone-400">cm</div>
                    )}
                  </div>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-stone-500">Son ölçü: {formatDate(latest.date)}{previous && ` · Oklar ${formatDate(previous.date)} tarihli ölçüye göre değişimi gösterir`}</p>

            {ms.length > 1 && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-brand-600">Ölçü geçmişi ({ms.length})</summary>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-stone-500">
                        <th className="py-2 pr-3">Tarih</th>
                        {MEASUREMENT_FIELDS.map((f) => <th key={f.key} className="py-2 pr-3">{f.label}</th>)}
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {ms.map((m) => (
                        <tr key={m._i} className="border-t border-stone-100 dark:border-stone-700">
                          <td className="py-2 pr-3">{formatDate(m.date)}</td>
                          {MEASUREMENT_FIELDS.map((f) => <td key={f.key} className="py-2 pr-3">{m[f.key] ?? '—'}</td>)}
                          <td><button className="text-xs text-red-500 hover:underline" onClick={() => deleteMeasurement(c.id, m._i)}>sil</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </>
        )}
      </section>

      <section className="card p-5">
        <h2 className="mb-3 font-semibold">🧾 Sipariş geçmişi</h2>
        {mine.length === 0 ? (
          <Empty text="Bu müşterinin siparişi yok." />
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-stone-700">
            {mine.map((o) => {
              const st = statusInfo(o.status)
              return (
                <li key={o.id}>
                  <Link to={`/siparis/${o.id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-brand-600">
                    <div className="min-w-0">
                      <div className="truncate font-medium">{o.description || 'Sipariş'}</div>
                      <div className="text-xs text-stone-500">{formatDate(o.orderDate)} → {formatDate(o.dueDate)}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="flex items-center gap-1.5 text-xs"><span className={`h-2 w-2 rounded-full ${st.dot}`} />{st.label}</span>
                      <span className="font-semibold">{formatMoney(o.totalPrice)}</span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <Modal open={edit} onClose={() => setEdit(false)} title="Müşteriyi düzenle">
        <CustomerForm initial={c} onSubmit={(d) => { updateCustomer(c.id, d); setEdit(false) }} />
      </Modal>
      <Modal open={measure} onClose={() => setMeasure(false)} title="Yeni ölçü" wide>
        <MeasurementForm last={latest} onSubmit={(m) => { addMeasurement(c.id, m); setMeasure(false) }} />
      </Modal>
    </>
  )
}
