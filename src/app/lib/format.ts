export function formatNumber(n: number) {
  return new Intl.NumberFormat('en-IN').format(n)
}

export function formatDateTime(iso: string) {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d)
}

export type Severity = 'safe' | 'watch' | 'critical' | 'info'

export function severityMeta(sev: Severity) {
  switch (sev) {
    case 'safe':
      return { label: 'Safe', className: 'bg-emerald-500/15 text-emerald-700 ring-emerald-500/25 dark:text-emerald-200' }
    case 'watch':
      return { label: 'Watch', className: 'bg-amber-500/15 text-amber-700 ring-amber-500/25 dark:text-amber-200' }
    case 'critical':
      return { label: 'Critical', className: 'bg-red-500/15 text-red-700 ring-red-500/25 dark:text-red-200' }
    case 'info':
      return { label: 'Info', className: 'bg-sky-500/15 text-sky-700 ring-sky-500/25 dark:text-sky-200' }
  }
}
