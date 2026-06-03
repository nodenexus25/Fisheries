import { Outlet } from 'react-router-dom'
import { useCallback, useState } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import Nav from './Nav'
import MobileNav from './MobileNav'

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const close = useCallback(() => setMobileOpen(false), [])
  const toggle = useCallback(() => setMobileOpen((v) => !v), [])

  return (
    <div className="min-h-dvh">
      <TopBar onToggleSidebar={toggle} />
      <div className="mx-auto flex max-w-screen-2xl">
        <Sidebar />

        {mobileOpen ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-slate-950/40" onClick={close} />
            <div className="absolute left-0 top-0 h-full w-80 bg-white shadow-xl dark:bg-slate-950">
              <div className="px-5 py-5">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">SSFF Fisheries</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Navigation</div>
              </div>
              <Nav onNavigate={close} />
            </div>
          </div>
        ) : null}

        <main className="min-w-0 flex-1 px-4 pb-24 pt-6 lg:pb-8">
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  )
}

