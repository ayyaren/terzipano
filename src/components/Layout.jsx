import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useStore } from '../lib/store.jsx'

const NAV = [
  { to: '/', label: 'Gösterge Paneli', icon: '📊', end: true },
  { to: '/pano', label: 'Sipariş Panosu', icon: '🗂️' },
  { to: '/musteriler', label: 'Müşteriler', icon: '👥' },
  { to: '/hizmetler', label: 'Fiyat Listesi', icon: '🏷️' },
  { to: '/ayarlar', label: 'Ayarlar & Yedek', icon: '⚙️' },
]

export default function Layout() {
  const { settings, updateSettings } = useStore()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.end}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-brand-600 text-white'
                : 'text-stone-600 hover:bg-stone-200/70 dark:text-stone-300 dark:hover:bg-stone-700'
            }`
          }
        >
          <span>{n.icon}</span>
          {n.label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen md:flex">
      {/* Mobil üst bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 dark:border-stone-700 dark:bg-stone-800 md:hidden">
        <Link to="/" className="font-bold">🧵 TerziPano</Link>
        <button className="btn-ghost px-2" onClick={() => setOpen((v) => !v)} aria-label="Menü">☰</button>
      </header>
      {open && <div className="border-b border-stone-200 bg-white p-3 dark:border-stone-700 dark:bg-stone-800 md:hidden">{nav}</div>}

      {/* Masaüstü yan menü */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-800 md:flex">
        <Link to="/" className="mb-1 flex items-center gap-2 px-2 text-xl font-bold">
          <span className="text-2xl">🧵</span> TerziPano
        </Link>
        <div className="mb-6 px-2 text-xs text-stone-400">{settings.shopName}</div>
        {nav}
        <div className="mt-auto space-y-2">
          <Link to="/siparis/yeni" className="btn-primary w-full">+ Yeni Sipariş</Link>
          <button className="btn-secondary w-full" onClick={() => updateSettings({ dark: !settings.dark })}>
            {settings.dark ? '☀️ Açık tema' : '🌙 Koyu tema'}
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        <Outlet />
      </main>

      {/* Mobil yeni sipariş butonu */}
      <Link
        to="/siparis/yeni"
        className="fixed bottom-5 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-3xl text-white shadow-lg md:hidden"
        aria-label="Yeni sipariş"
      >
        +
      </Link>
    </div>
  )
}
