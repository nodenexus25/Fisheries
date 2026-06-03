import { Activity, ChartLine, ClipboardCheck, FileDown, MapPin, Settings, Shield, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../lib/cn'

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: Activity },
  { to: '/monitoring', label: 'Live Monitoring', icon: Shield },
  { to: '/map', label: 'Pond Map', icon: MapPin },
  { to: '/inspections', label: 'Inspections', icon: ClipboardCheck },
  { to: '/inspectors', label: 'Inspectors', icon: Users },
  { to: '/analytics', label: 'Analytics', icon: ChartLine },
  { to: '/health', label: 'Fish Health', icon: Activity },
  { to: '/reports', label: 'Reports', icon: FileDown },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Nav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1 p-3">
      {nav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
              'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900/60 dark:hover:text-slate-100',
              isActive && 'bg-slate-100 text-slate-900 dark:bg-slate-900/70 dark:text-slate-100',
            )
          }
        >
          <item.icon size={18} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

