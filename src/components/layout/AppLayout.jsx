import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { useMe } from '../../hooks/useMe'
import { cn } from '../../utils/format'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout() {
  const { logout } = useAuth()
  const me = useMe()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('exchango:sidebar') === 'collapsed')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuPath, setMenuPath] = useState(location.pathname)

  if (location.pathname !== menuPath) {
    setMenuPath(location.pathname)
    setMobileOpen(false)
  }

  function toggleCollapse() {
    setCollapsed((value) => {
      const next = !value
      localStorage.setItem('exchango:sidebar', next ? 'collapsed' : 'open')
      return next
    })
  }

  async function handleLogout() {
    await logout()
    toast.success('You have been logged out.')
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-[#f3f6fb]">
      {mobileOpen ? (
        <button type="button" className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
      ) : null}
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onToggleCollapse={toggleCollapse}
        onLogout={handleLogout}
        user={me}
      />
      <div className={cn('min-h-screen transition-[padding] duration-300', collapsed ? 'lg:pl-[84px]' : 'lg:pl-[260px]')}>
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
