import { useRef, useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { PageHeader, ConfirmButton } from '../components/ui.jsx'
import { todayISO } from '../lib/utils.js'

export default function Settings() {
  const { settings, updateSettings, exportData, importData, loadDemo, clearAll, customers, orders, services } = useStore()
  const [msg, setMsg] = useState(null)
  const fileRef = useRef(null)

  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `terzipano-yedek-${todayISO()}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMsg({ ok: true, text: 'Yedek dosyası indirildi.' })
  }

  const upload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        importData(reader.result)
        setMsg({ ok: true, text: 'Yedek başarıyla yüklendi.' })
      } catch (err) {
        setMsg({ ok: false, text: `Yükleme başarısız: ${err.message}` })
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <>
      <PageHeader title="Ayarlar & Yedek" />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">🏪 Dükkân</h2>
          <label className="label">Dükkân adı (WhatsApp mesajlarında kullanılır)</label>
          <input className="input" value={settings.shopName} onChange={(e) => updateSettings({ shopName: e.target.value })} />
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-brand-600" checked={!!settings.dark} onChange={(e) => updateSettings({ dark: e.target.checked })} />
            Koyu tema
          </label>
        </section>

        <section className="card p-5">
          <h2 className="mb-1 font-semibold">💾 Yedekleme</h2>
          <p className="mb-4 text-sm text-stone-500">
            Veriler bu tarayıcının LocalStorage alanında saklanır ({customers.length} müşteri, {orders.length} sipariş, {services.length} hizmet).
            Tarayıcı verisi silinirse kaybolmaması için düzenli yedek al.
          </p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={download}>⬇️ JSON olarak dışa aktar</button>
            <button className="btn-secondary" onClick={() => fileRef.current?.click()}>⬆️ Yedekten geri yükle</button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={upload} />
          </div>
          {msg && (
            <div className={`mt-3 rounded-lg px-3 py-2 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-red-50 text-red-700 dark:bg-red-900/40 dark:text-red-300'}`}>
              {msg.text}
            </div>
          )}
        </section>

        <section className="card p-5 lg:col-span-2">
          <h2 className="mb-1 font-semibold">🧪 Veri</h2>
          <p className="mb-4 text-sm text-stone-500">Uygulamayı denemek için örnek verileri yükleyebilir ya da her şeyi silip sıfırdan başlayabilirsin.</p>
          <div className="flex flex-wrap gap-2">
            <ConfirmButton className="btn-secondary" confirmText="Mevcut veri silinip örnekler yüklensin mi?" onConfirm={() => { loadDemo(); setMsg({ ok: true, text: 'Örnek veriler yüklendi.' }) }}>
              Örnek verileri yükle
            </ConfirmButton>
            <ConfirmButton className="btn-ghost text-red-600" confirmText="Tüm veriler silinsin mi?" onConfirm={() => { clearAll(); setMsg({ ok: true, text: 'Tüm veriler silindi.' }) }}>
              Tüm verileri sil
            </ConfirmButton>
          </div>
        </section>
      </div>
    </>
  )
}
