import { NavLink } from 'react-router-dom'
import { Activity, ClipboardCheck, MapPin, Shield, Users } from 'lucide-react'
import { cn } from '../lib/cn'

const items = [
  { to: '/dashboard', label: 'Home', icon: Activity },
  { to: '/monitoring', label: 'Live', icon: Shield },
  { to: '/map', label: 'Map', icon: MapPin },
  { to: '/inspections', label: 'Inspect', icon: ClipboardCheck },
  { to: '/inspectors', label: 'Team', icon: Users },
]

export default function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 lg:hidden">
      <div className="mx-auto grid max-w-screen-2xl grid-cols-5 gap-1 px-2 py-2">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-medium',
                'text-slate-500 dark:text-slate-400',
                isActive && 'bg-slate-100 text-slate-900 dark:bg-slate-900/60 dark:text-slate-100',
              )
            }
          >
            <it.icon size={18} />
            <span>{it.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

