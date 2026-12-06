import { Link } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'
import { STATUSES, formatDate, formatMoney, remaining, urgency, whatsappLink } from '../lib/utils.js'

export default function OrderCard({ order, draggable, onDragStart }) {
  const { customerById, moveOrder, settings } = useStore()
  const customer = customerById(order.customerId)
  const u = urgency(order)
  const idx = STATUSES.findIndex((s) => s.key === order.status)
  const prev = STATUSES[idx - 1]
  const next = STATUSES[idx + 1]
  const rest = remaining(order)

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', order.id)
        onDragStart?.(order.id)
      }}
      className="card cursor-grab p-3 text-sm active:cursor-grabbing"
    >
      <div className="mb-1 flex items-start justify-between gap-2">
        <Link to={`/musteriler/${order.customerId}`} className="font-semibold hover:text-brand-600">
          {customer?.name ?? 'Silinmiş müşteri'}
        </Link>
        {u && <span className={`badge shrink-0 ${u.cls}`}>{u.label}</span>}
      </div>
      <div className="mb-2 line-clamp-2 text-stone-600 dark:text-stone-300">{order.description || '—'}</div>
      {order.fabric && <div className="mb-1 text-xs text-stone-500">🧶 {order.fabric}</div>}
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
        <span>📅 {formatDate(order.dueDate)}</span>
        {order.fittingDate && order.status !== 'teslim' && <span>📐 Prova {formatDate(order.fittingDate)}</span>}
      </div>
      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="font-semibold">{formatMoney(order.totalPrice)}</span>
        {rest > 0 ? (
          <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">Kalan {formatMoney(rest)}</span>
        ) : (
          <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">Ödendi</span>
        )}
      </div>

      {order.status === 'hazir' && customer?.phone && (
        <a
          href={whatsappLink(order, customer, settings.shopName)}
          target="_blank"
          rel="noreferrer"
          className="btn mt-2 w-full bg-emerald-500 py-1.5 text-xs text-white hover:bg-emerald-600"
        >
          💬 WhatsApp ile haber ver
        </a>
      )}

      <div className="mt-2 flex items-center justify-between gap-1 border-t border-stone-100 pt-2 dark:border-stone-700">
        <button className="btn-ghost px-2 py-1 text-xs" disabled={!prev} onClick={() => moveOrder(order.id, prev.key)} title={prev ? `← ${prev.label}` : ''}>
          ←
        </button>
        <Link to={`/siparis/${order.id}`} className="btn-ghost px-2 py-1 text-xs">Düzenle</Link>
        <button className="btn-ghost px-2 py-1 text-xs" disabled={!next} onClick={() => moveOrder(order.id, next.key)} title={next ? `${next.label} →` : ''}>
          {next ? `${next.label} →` : '✓'}
        </button>
      </div>
    </div>
  )
}
