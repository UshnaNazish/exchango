import {
  ArrowLeftRight,
  BookOpen,
  Inbox,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  Store,
  UserRound,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import Avatar from '../common/Avatar'
import CountBadge from '../common/CountBadge'
import Logo from '../common/Logo'
import { useNotifications } from '../../hooks/useNotifications'
import { countGroup } from '../../utils/notifications'
import { cn } from '../../utils/format'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/marketplace', label: 'Skill Marketplace', icon: Store },
  { to: '/matches', label: 'Find Matches', icon: Sparkles },
  { to: '/requests', label: 'Exchange Requests', icon: Inbox },
  { to: '/exchanges', label: 'My Exchanges', icon: ArrowLeftRight },
  { to: '/lessons', label: 'Lessons', icon: BookOpen, end: false },
  { to: '/profile', label: 'My Profile', icon: UserRound },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const BADGE_GROUPS = {
  '/requests': 'requests',
  '/lessons': 'lessons',
  '/exchanges': 'exchanges',
}

export default function Sidebar({ collapsed, mobileOpen, onClose, onToggleCollapse, onLogout, user }) {
  const notifications = useNotifications()

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-all duration-300',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
        'lg:translate-x-0',
        collapsed ? 'lg:w-[84px]' : 'lg:w-[260px]',
      )}
    >
      <div className={cn('flex items-center justify-between px-4 py-5', collapsed && 'lg:justify-center lg:px-2')}>
        <Logo wordClassName={collapsed ? 'lg:hidden' : ''} />
        <button type="button" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const count = BADGE_GROUPS[item.to] ? countGroup(notifications, BADGE_GROUPS[item.to]) : 0
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end !== false}
              title={count ? `${item.label}, ${count} new` : item.label}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  collapsed && 'lg:justify-center lg:px-0',
                )
              }
            >
              <span className="relative">
                <Icon size={18} />
                {count && collapsed ? <CountBadge count={count} className="absolute -top-2 -right-2 hidden lg:inline-flex" /> : null}
              </span>
              <span className={cn('flex-1', collapsed && 'lg:sr-only')}>{item.label}</span>
              {count ? <CountBadge count={count} className={cn(collapsed && 'lg:hidden')} /> : null}
            </NavLink>
          )
        })}
      </nav>

      <div className="space-y-2 border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 lg:flex"
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          <span className={cn(collapsed && 'lg:sr-only')}>{collapsed ? 'Expand' : 'Collapse'}</span>
        </button>
        <div className={cn('flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-2.5', collapsed && 'lg:justify-center lg:px-0')}>
          <Avatar name={user?.fullName} src={user?.avatarUrl} size="sm" />
          <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
            <p className="truncate text-sm font-semibold text-slate-900">{user?.fullName}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className={cn(
            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700',
            collapsed && 'lg:justify-center lg:px-0',
          )}
        >
          <LogOut size={18} />
          <span className={cn(collapsed && 'lg:sr-only')}>Logout</span>
        </button>
      </div>
    </aside>
  )
}
