import { useEffect, useRef, useState } from 'react'
import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useNotifications } from '../../hooks/useNotifications'
import { formatRelative } from '../../utils/format'
import CountBadge from '../common/CountBadge'

export default function NotificationBell() {
  const items = useNotifications()
  const { markSeen } = useApp()
  const [open, setOpen] = useState(false)
  const panel = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    function onPointer(event) {
      if (!panel.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [open])

  function openItem(item) {
    markSeen(item.patch)
    setOpen(false)
  }

  function markAll() {
    items.forEach((item) => markSeen(item.patch))
  }

  return (
    <div className="relative" ref={panel}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100"
        aria-label={items.length ? `${items.length} unread notifications` : 'Notifications'}
      >
        <Bell size={18} />
        <CountBadge count={items.length} className="absolute -top-0.5 -right-0.5" />
      </button>
      {open ? (
        <div className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-200">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-slate-900">Notifications</p>
            {items.length ? (
              <button type="button" className="text-xs font-semibold text-indigo-600" onClick={markAll}>
                Mark all read
              </button>
            ) : null}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length ? (
              items.map((item) => (
                <Link
                  key={item.id}
                  to={item.href}
                  onClick={() => openItem(item)}
                  className="block border-b border-slate-50 px-4 py-3 last:border-0 hover:bg-indigo-50"
                >
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500">{item.body}</p>
                  <p className="mt-1 text-[11px] font-medium text-slate-400">{formatRelative(item.createdAt)}</p>
                </Link>
              ))
            ) : (
              <p className="px-4 py-8 text-center text-sm text-slate-500">You're all caught up.</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
