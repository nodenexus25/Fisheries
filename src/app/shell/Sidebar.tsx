import Nav from './Nav'

export default function Sidebar() {
  return (
    <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950/40 lg:block">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-teal-400 to-sky-500" />
        <div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">SSFF Fisheries</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Enterprise Dashboard</div>
        </div>
      </div>
      <Nav />
      <div className="px-5 pb-5 pt-2 text-xs text-slate-500 dark:text-slate-400">
        IoT sync: <span className="font-medium text-slate-900 dark:text-slate-100">Placeholder</span>
      </div>
    </aside>
  )
}

