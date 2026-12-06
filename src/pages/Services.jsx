import { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { PageHeader, ConfirmButton, Empty } from '../components/ui.jsx'
import { formatMoney } from '../lib/utils.js'

const blank = { name: '', price: '', estimatedDays: 1 }

export default function Services() {
  const { services, orders, addService, updateService, deleteService } = useStore()
  const [f, setF] = useState(blank)
  const [editing, setEditing] = useState(null)
  const [ef, setEf] = useState(blank)

  const usage = (id) => orders.filter((o) => (o.serviceIds || []).includes(id)).length

  return (
    <>
      <PageHeader title="Fiyat Listesi" subtitle="Siparişte hizmet seçince fiyat ve tahmini teslim tarihi otomatik dolar." />

      <form
        className="card mb-6 grid gap-3 p-4 sm:grid-cols-[1fr_140px_140px_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault()
          if (!f.name.trim()) return
          addService({ name: f.name.trim(), price: Number(f.price) || 0, estimatedDays: Number(f.estimatedDays) || 1 })
          setF(blank)
        }}
      >
        <div><label className="label">Hizmet adı</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Örn. Etek boyu kısaltma" /></div>
        <div><label className="label">Fiyat (₺)</label><input type="number" min="0" className="input" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></div>
        <div><label className="label">Süre (gün)</label><input type="number" min="1" className="input" value={f.estimatedDays} onChange={(e) => setF({ ...f, estimatedDays: e.target.value })} /></div>
        <button className="btn-primary">+ Ekle</button>
      </form>

      <div className="card overflow-hidden">
        {services.length === 0 ? (
          <Empty icon="🏷️" text="Henüz hizmet eklenmemiş." />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left text-xs uppercase text-stone-500 dark:bg-stone-900">
              <tr>
                <th className="px-4 py-3">Hizmet</th>
                <th className="px-4 py-3">Fiyat</th>
                <th className="px-4 py-3">Tahmini süre</th>
                <th className="hidden px-4 py-3 sm:table-cell">Kullanım</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {services.map((s) =>
                editing === s.id ? (
                  <tr key={s.id} className="border-t border-stone-100 dark:border-stone-700">
                    <td className="px-4 py-2"><input className="input" value={ef.name} onChange={(e) => setEf({ ...ef, name: e.target.value })} /></td>
                    <td className="px-4 py-2"><input type="number" className="input w-28" value={ef.price} onChange={(e) => setEf({ ...ef, price: e.target.value })} /></td>
                    <td className="px-4 py-2"><input type="number" className="input w-20" value={ef.estimatedDays} onChange={(e) => setEf({ ...ef, estimatedDays: e.target.value })} /></td>
                    <td className="hidden px-4 py-2 sm:table-cell" />
                    <td className="whitespace-nowrap px-4 py-2 text-right">
                      <button className="btn-primary py-1" onClick={() => { updateService(s.id, { name: ef.name, price: Number(ef.price) || 0, estimatedDays: Number(ef.estimatedDays) || 1 }); setEditing(null) }}>Kaydet</button>
                      <button className="btn-ghost py-1" onClick={() => setEditing(null)}>Vazgeç</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={s.id} className="border-t border-stone-100 dark:border-stone-700">
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3">{formatMoney(s.price)}</td>
                    <td className="px-4 py-3">{s.estimatedDays} gün</td>
                    <td className="hidden px-4 py-3 text-stone-500 sm:table-cell">{usage(s.id)} sipariş</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button className="btn-ghost py-1" onClick={() => { setEditing(s.id); setEf(s) }}>Düzenle</button>
                      <ConfirmButton className="btn-ghost py-1 text-red-600" confirmText="Silinsin mi?" onConfirm={() => deleteService(s.id)}>Sil</ConfirmButton>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
