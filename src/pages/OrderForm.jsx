import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { PageHeader, ConfirmButton, Empty } from '../components/ui.jsx'
import { STATUSES, addDays, formatMoney, todayISO, whatsappLink } from '../lib/utils.js'

export default function OrderForm() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { orders, customers, services, addOrder, updateOrder, deleteOrder, addCustomer, customerById, settings } = useStore()
  const existing = id ? orders.find((o) => o.id === id) : null

  const [f, setF] = useState(() =>
    existing
      ? { ...existing, serviceIds: existing.serviceIds || [] }
      : {
          customerId: params.get('musteri') || '',
          serviceIds: [],
          description: '',
          fabric: '',
          status: 'alindi',
          orderDate: todayISO(),
          fittingDate: '',
          dueDate: addDays(todayISO(), 3),
          totalPrice: 0,
          deposit: 0,
        },
  )
  const [newCustomer, setNewCustomer] = useState(!existing && customers.length === 0)
  const [nc, setNc] = useState({ name: '', phone: '' })
  const [error, setError] = useState('')

  if (id && !existing) {
    return <div className="card"><Empty icon="🤷" text="Sipariş bulunamadı."><Link to="/pano" className="btn-secondary">Panoya dön</Link></Empty></div>
  }

  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))

  // Hizmet seçimi fiyatı, açıklamayı ve tahmini teslim tarihini otomatik doldurur
  const toggleService = (sid) => {
    setF((s) => {
      const ids = s.serviceIds.includes(sid) ? s.serviceIds.filter((x) => x !== sid) : [...s.serviceIds, sid]
      const chosen = services.filter((x) => ids.includes(x.id))
      const maxDays = Math.max(1, ...chosen.map((x) => Number(x.estimatedDays) || 1))
      return {
        ...s,
        serviceIds: ids,
        totalPrice: chosen.reduce((a, x) => a + (Number(x.price) || 0), 0),
        description: chosen.map((x) => x.name).join(', '),
        dueDate: addDays(s.orderDate || todayISO(), maxDays),
      }
    })
  }

  const rest = Math.max(0, (Number(f.totalPrice) || 0) - (Number(f.deposit) || 0))

  const submit = (e) => {
    e.preventDefault()
    setError('')
    let customerId = f.customerId
    if (newCustomer) {
      if (!nc.name.trim()) return setError('Yeni müşterinin adını yaz.')
      customerId = addCustomer({ name: nc.name.trim(), phone: nc.phone.trim() }).id
    }
    if (!customerId) return setError('Bir müşteri seç ya da yeni müşteri ekle.')
    if (!f.description.trim() && f.serviceIds.length === 0) return setError('En az bir hizmet seç ya da açıklama yaz.')
    if (Number(f.deposit) > Number(f.totalPrice)) return setError('Kapora toplam tutardan büyük olamaz.')

    const data = {
      customerId,
      serviceIds: f.serviceIds,
      description: f.description.trim(),
      fabric: f.fabric.trim(),
      status: f.status,
      orderDate: f.orderDate,
      fittingDate: f.fittingDate,
      dueDate: f.dueDate,
      totalPrice: Number(f.totalPrice) || 0,
      deposit: Number(f.deposit) || 0,
      deliveredAt: f.status === 'teslim' ? existing?.deliveredAt || todayISO() : '',
    }
    if (existing) updateOrder(existing.id, data)
    else addOrder(data)
    nav('/pano')
  }

  const customer = customerById(f.customerId)

  return (
    <>
      <Link to="/pano" className="mb-3 inline-block text-sm text-stone-500 hover:text-brand-600">← Sipariş panosu</Link>
      <PageHeader title={existing ? 'Siparişi düzenle' : 'Yeni sipariş'}>
        {existing && existing.status === 'hazir' && customer?.phone && (
          <a className="btn bg-emerald-500 text-white hover:bg-emerald-600" target="_blank" rel="noreferrer" href={whatsappLink(existing, customer, settings.shopName)}>
            💬 WhatsApp ile haber ver
          </a>
        )}
        {existing && (
          <ConfirmButton confirmText="Sipariş silinsin mi?" onConfirm={() => { deleteOrder(existing.id); nav('/pano') }}>Siparişi sil</ConfirmButton>
        )}
      </PageHeader>

      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-5">
            <h2 className="mb-3 font-semibold">👤 Müşteri</h2>
            {!newCustomer ? (
              <div className="flex flex-wrap gap-2">
                <select className="input flex-1" value={f.customerId} onChange={(e) => set('customerId', e.target.value)}>
                  <option value="">Müşteri seç…</option>
                  {[...customers].sort((a, b) => a.name.localeCompare(b.name, 'tr')).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}{c.phone ? ` – ${c.phone}` : ''}</option>
                  ))}
                </select>
                {!existing && <button type="button" className="btn-secondary" onClick={() => setNewCustomer(true)}>+ Yeni müşteri</button>}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Ad Soyad *</label>
                  <input className="input" value={nc.name} onChange={(e) => setNc({ ...nc, name: e.target.value })} />
                </div>
                <div>
                  <label className="label">Telefon</label>
                  <input className="input" type="tel" placeholder="0532 123 45 67" value={nc.phone} onChange={(e) => setNc({ ...nc, phone: e.target.value })} />
                </div>
                {customers.length > 0 && (
                  <button type="button" className="text-left text-sm text-brand-600 hover:underline" onClick={() => setNewCustomer(false)}>← Kayıtlı müşteri seç</button>
                )}
              </div>
            )}
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-semibold">✂️ Hizmetler</h2>
            {services.length === 0 ? (
              <p className="text-sm text-stone-500">Fiyat listesi boş. <Link to="/hizmetler" className="text-brand-600 hover:underline">Hizmet ekle</Link> ya da aşağıya açıklama yaz.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {services.map((s) => {
                  const on = f.serviceIds.includes(s.id)
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => toggleService(s.id)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition ${
                        on ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30' : 'border-stone-200 hover:border-stone-300 dark:border-stone-600'
                      }`}
                    >
                      <span>{on ? '☑️' : '⬜'} {s.name}</span>
                      <span className="text-stone-500">{formatMoney(s.price)}</span>
                    </button>
                  )
                })}
              </div>
            )}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Açıklama</label>
                <textarea className="input" rows={2} value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="Örn. Lacivert pantolon paça 3 cm kısalacak" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Kumaş bilgisi</label>
                <input className="input" value={f.fabric} onChange={(e) => set('fabric', e.target.value)} placeholder="Örn. Müşteri getirdi – keten, 2,5 m" />
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-3 font-semibold">📅 Tarihler & durum</h2>
            <div className="space-y-3">
              <div>
                <label className="label">Durum</label>
                <select className="input" value={f.status} onChange={(e) => set('status', e.target.value)}>
                  {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Sipariş tarihi</label>
                <input type="date" className="input" value={f.orderDate} onChange={(e) => set('orderDate', e.target.value)} />
              </div>
              <div>
                <label className="label">Prova tarihi</label>
                <input type="date" className="input" value={f.fittingDate} onChange={(e) => set('fittingDate', e.target.value)} />
              </div>
              <div>
                <label className="label">Teslim tarihi</label>
                <input type="date" className="input" required value={f.dueDate} onChange={(e) => set('dueDate', e.target.value)} />
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-semibold">💰 Ödeme</h2>
            <div className="space-y-3">
              <div>
                <label className="label">Toplam tutar (₺)</label>
                <input type="number" min="0" className="input" value={f.totalPrice} onChange={(e) => set('totalPrice', e.target.value)} />
              </div>
              <div>
                <label className="label">Alınan kapora (₺)</label>
                <div className="flex gap-2">
                  <input type="number" min="0" className="input" value={f.deposit} onChange={(e) => set('deposit', e.target.value)} />
                  <button type="button" className="btn-secondary whitespace-nowrap" onClick={() => set('deposit', f.totalPrice)}>Tamamı</button>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 dark:bg-stone-900">
                <span className="text-sm text-stone-500">Kalan</span>
                <span className={`text-lg font-bold ${rest ? 'text-amber-600' : 'text-emerald-600'}`}>{formatMoney(rest)}</span>
              </div>
            </div>
          </section>

          {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/40 dark:text-red-300">{error}</div>}
          <button className="btn-primary w-full py-3">{existing ? 'Değişiklikleri kaydet' : 'Siparişi oluştur'}</button>
        </div>
      </form>
    </>
  )
}
