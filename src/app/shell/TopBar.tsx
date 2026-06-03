import { Bell, Moon, Sun } from 'lucide-react'
import { useMemo, useState } from 'react'
import Button from '../ui/Button'
import { cn } from '../lib/cn'
import { useAppStore } from '../state/useAppStore'
import Badge from '../ui/Badge'
import { formatDateTime } from '../lib/format'

export default function TopBar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const { state, dispatch } = useAppStore()
  const roleLabel = useMemo(() => (state.role === 'admin' ? 'Admin' : 'Inspector'), [state.role])
  const [openAlerts, setOpenAlerts] = useState(false)
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/60">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-3 px-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          className={cn(
            'inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset ring-slate-200 hover:bg-slate-50',
            'dark:ring-slate-800 dark:hover:bg-slate-900/60 lg:hidden',
          )}
          aria-label="Open navigation"
        >
          <span className="h-3 w-5 border-y-2 border-slate-700 dark:border-slate-200" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Sanjivani Sugar Factory</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Fishery Inspection & Monitoring</div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300">
            Role: <span className="font-semibold text-slate-900 dark:text-slate-100">{roleLabel}</span>
          </div>
          <select
            value={state.role}
            onChange={(e) => dispatch({ type: 'setRole', role: e.target.value as 'admin' | 'inspector' })}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none ring-0 focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
            aria-label="Switch role"
          >
            <option value="admin">Admin</option>
            <option value="inspector">Inspector</option>
          </select>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => dispatch({ type: 'toggleTheme' })}
          aria-label="Toggle dark mode"
        >
          {state.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </Button>

        <Button variant="ghost" size="sm" aria-label="Notifications" onClick={() => setOpenAlerts(true)}>
          <Bell size={16} />
          <span className="hidden sm:inline">Alerts</span>
        </Button>
      </div>

      {openAlerts ? (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-950/40" onClick={() => setOpenAlerts(false)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-md border-l border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Notification Center</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Unsafe parameter alerts and breach timeline</div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setOpenAlerts(false)}>
                Close
              </Button>
            </div>
            <div className="max-h-full overflow-auto p-4">
              <div className="space-y-3">
                {state.alerts.map((a) => (
                  <div key={a.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{a.pondName}</div>
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{a.region}</div>
                      </div>
                      <Badge severity={a.severity} />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="text-sm text-slate-700 dark:text-slate-200">
                        {a.parameter}: <span className="font-semibold">{a.valueText}</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{formatDateTime(a.at)}</div>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button variant="ghost" size="sm">
                        Acknowledge
                      </Button>
                      <Button size="sm">Assign</Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
