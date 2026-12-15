import { Menu } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import NotificationBell from './NotificationBell'

export default function Topbar({ onMenu }) {
  const { dataMode } = useApp()

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <p className="text-sm font-medium text-slate-500">
          Teach what you know. <span className="text-slate-800">Learn what you love.</span>
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="hidden rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold tracking-wide text-indigo-700 uppercase sm:inline">
          {dataMode === 'supabase' ? 'Supabase' : 'Local demo'}
        </span>
        <NotificationBell />
      </div>
    </header>
  )
}
