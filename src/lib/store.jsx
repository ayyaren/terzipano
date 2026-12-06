import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { uid, todayISO, addDays } from './utils.js'

const KEYS = {
  customers: 'terzipano.customers',
  services: 'terzipano.services',
  orders: 'terzipano.orders',
  settings: 'terzipano.settings',
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* depolama dolu veya kapalı */
  }
}

export function demoData() {
  const t = todayISO()
  const s = [
    { id: uid(), name: 'Paça kısaltma', price: 150, estimatedDays: 1 },
    { id: uid(), name: 'Bel daraltma', price: 250, estimatedDays: 2 },
    { id: uid(), name: 'Fermuar değişimi', price: 200, estimatedDays: 1 },
    { id: uid(), name: 'Ceket kol kısaltma', price: 350, estimatedDays: 3 },
    { id: uid(), name: 'Elbise dikimi', price: 3500, estimatedDays: 14 },
    { id: uid(), name: 'Gömlek dikimi', price: 1200, estimatedDays: 7 },
    { id: uid(), name: 'Perde dikimi (m)', price: 120, estimatedDays: 5 },
  ]
  const c = [
    { id: uid(), name: 'Ayşe Yılmaz', phone: '0532 111 22 33', note: 'Bol kesim sever', createdAt: addDays(t, -60),
      measurements: [
        { date: addDays(t, -60), chest: 92, waist: 74, hip: 100, shoulder: 39, sleeve: 58, height: 165, inseam: 76 },
        { date: addDays(t, -5), chest: 94, waist: 76, hip: 101, shoulder: 39, sleeve: 58, height: 165, inseam: 76 },
      ] },
    { id: uid(), name: 'Mehmet Kaya', phone: '0544 222 33 44', note: '', createdAt: addDays(t, -40),
      measurements: [{ date: addDays(t, -40), chest: 104, waist: 90, hip: 102, shoulder: 47, sleeve: 64, height: 180, inseam: 82 }] },
    { id: uid(), name: 'Zeynep Demir', phone: '0555 333 44 55', note: 'Düğün elbisesi – acil', createdAt: addDays(t, -20),
      measurements: [{ date: addDays(t, -20), chest: 86, waist: 66, hip: 94, shoulder: 37, sleeve: 57, height: 168, inseam: 78 }] },
    { id: uid(), name: 'Ali Çelik', phone: '0505 444 55 66', note: '', createdAt: addDays(t, -10), measurements: [] },
    { id: uid(), name: 'Elif Şahin', phone: '0533 555 66 77', note: 'Perde siparişleri', createdAt: addDays(t, -90), measurements: [] },
  ]
  const o = (ci, si, extra) => {
    const svc = si.map((i) => s[i])
    return {
      id: uid(), customerId: c[ci].id, serviceIds: svc.map((x) => x.id),
      description: svc.map((x) => x.name).join(', '), fabric: '',
      totalPrice: svc.reduce((a, x) => a + x.price, 0), deposit: 0,
      orderDate: t, fittingDate: '', dueDate: addDays(t, 3), deliveredAt: '',
      createdAt: t, updatedAt: t, ...extra,
    }
  }
  const orders = [
    o(2, [4], { status: 'prova', fabric: 'Pudra saten, 4 m', deposit: 1500, orderDate: addDays(t, -12), fittingDate: t, dueDate: addDays(t, 2) }),
    o(0, [1, 0], { status: 'dikim', orderDate: addDays(t, -2), dueDate: addDays(t, 1), deposit: 100 }),
    o(1, [3], { status: 'alindi', orderDate: t, dueDate: addDays(t, 4) }),
    o(1, [5], { status: 'kesim', fabric: 'Beyaz poplin', deposit: 600, orderDate: addDays(t, -3), fittingDate: addDays(t, 1), dueDate: addDays(t, 5) }),
    o(3, [2], { status: 'hazir', orderDate: addDays(t, -2), dueDate: t }),
    o(0, [0], { status: 'dikim', orderDate: addDays(t, -6), dueDate: addDays(t, -1) }),
    o(4, [6], { status: 'teslim', totalPrice: 1440, deposit: 1440, description: 'Salon perdesi 12 m', orderDate: addDays(t, -40), dueDate: addDays(t, -33), deliveredAt: addDays(t, -33) }),
    o(2, [1], { status: 'teslim', deposit: 250, orderDate: addDays(t, -70), dueDate: addDays(t, -66), deliveredAt: addDays(t, -66) }),
    o(1, [3, 0], { status: 'teslim', deposit: 500, orderDate: addDays(t, -100), dueDate: addDays(t, -96), deliveredAt: addDays(t, -96) }),
    o(0, [5], { status: 'teslim', deposit: 1200, orderDate: addDays(t, -130), dueDate: addDays(t, -122), deliveredAt: addDays(t, -122) }),
    o(4, [6], { status: 'teslim', totalPrice: 960, deposit: 960, description: 'Yatak odası perdesi 8 m', orderDate: addDays(t, -14), dueDate: addDays(t, -8), deliveredAt: addDays(t, -8) }),
  ]
  return { customers: c, services: s, orders }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    const seeded = read(KEYS.orders, null) === null
    const demo = seeded ? demoData() : null
    return {
      customers: read(KEYS.customers, demo?.customers ?? []),
      services: read(KEYS.services, demo?.services ?? []),
      orders: read(KEYS.orders, demo?.orders ?? []),
      settings: read(KEYS.settings, { shopName: 'Usta Terzi', dark: false }),
    }
  })

  useEffect(() => { write(KEYS.customers, state.customers) }, [state.customers])
  useEffect(() => { write(KEYS.services, state.services) }, [state.services])
  useEffect(() => { write(KEYS.orders, state.orders) }, [state.orders])
  useEffect(() => {
    write(KEYS.settings, state.settings)
    document.documentElement.classList.toggle('dark', !!state.settings.dark)
  }, [state.settings])

  const patch = useCallback((key, fn) => setState((s) => ({ ...s, [key]: fn(s[key]) })), [])

  const api = {
    ...state,
    // Müşteriler
    addCustomer: (data) => {
      const c = { id: uid(), measurements: [], note: '', phone: '', createdAt: todayISO(), ...data }
      patch('customers', (l) => [...l, c])
      return c
    },
    updateCustomer: (id, data) => patch('customers', (l) => l.map((c) => (c.id === id ? { ...c, ...data } : c))),
    deleteCustomer: (id) => {
      patch('customers', (l) => l.filter((c) => c.id !== id))
      patch('orders', (l) => l.filter((o) => o.customerId !== id))
    },
    addMeasurement: (id, m) =>
      patch('customers', (l) => l.map((c) => (c.id === id ? { ...c, measurements: [...c.measurements, m] } : c))),
    deleteMeasurement: (id, idx) =>
      patch('customers', (l) => l.map((c) => (c.id === id ? { ...c, measurements: c.measurements.filter((_, i) => i !== idx) } : c))),
    // Hizmetler
    addService: (data) => patch('services', (l) => [...l, { id: uid(), ...data }]),
    updateService: (id, data) => patch('services', (l) => l.map((s) => (s.id === id ? { ...s, ...data } : s))),
    deleteService: (id) => patch('services', (l) => l.filter((s) => s.id !== id)),
    // Siparişler
    addOrder: (data) => {
      const o = { id: uid(), status: 'alindi', createdAt: todayISO(), updatedAt: todayISO(), deliveredAt: '', ...data }
      patch('orders', (l) => [...l, o])
      return o
    },
    updateOrder: (id, data) =>
      patch('orders', (l) => l.map((o) => (o.id === id ? { ...o, ...data, updatedAt: todayISO() } : o))),
    moveOrder: (id, status) =>
      patch('orders', (l) =>
        l.map((o) =>
          o.id === id
            ? { ...o, status, updatedAt: todayISO(), deliveredAt: status === 'teslim' ? o.deliveredAt || todayISO() : '' }
            : o,
        ),
      ),
    deleteOrder: (id) => patch('orders', (l) => l.filter((o) => o.id !== id)),
    // Ayarlar & yedek
    updateSettings: (data) => patch('settings', (s) => ({ ...s, ...data })),
    exportData: () => JSON.stringify({ app: 'terzipano', version: 1, exportedAt: new Date().toISOString(), ...state }, null, 2),
    importData: (json) => {
      const d = JSON.parse(json)
      if (!Array.isArray(d.customers) || !Array.isArray(d.orders) || !Array.isArray(d.services)) {
        throw new Error('Geçersiz yedek dosyası')
      }
      setState((s) => ({ customers: d.customers, services: d.services, orders: d.orders, settings: { ...s.settings, ...(d.settings || {}) } }))
    },
    loadDemo: () => setState((s) => ({ ...s, ...demoData() })),
    clearAll: () => setState((s) => ({ ...s, customers: [], services: [], orders: [] })),
  }

  api.customerById = (id) => state.customers.find((c) => c.id === id)

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)
