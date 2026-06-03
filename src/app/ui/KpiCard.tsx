import { cn } from '../lib/cn'
import { Card, CardBody } from './Card'

export default function KpiCard({
  label,
  value,
  subtext,
  accent = 'teal',
}: {
  label: string
  value: string
  subtext?: string
  accent?: 'teal' | 'sky' | 'amber' | 'red'
}) {
  return (
    <Card className="relative overflow-hidden">
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-1',
          accent === 'teal' && 'bg-gradient-to-r from-teal-400 to-sky-500',
          accent === 'sky' && 'bg-gradient-to-r from-sky-400 to-cyan-400',
          accent === 'amber' && 'bg-gradient-to-r from-amber-400 to-orange-500',
          accent === 'red' && 'bg-gradient-to-r from-red-400 to-rose-500',
        )}
      />
      <CardBody className="pt-5">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</div>
        <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{value}</div>
        {subtext ? <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">{subtext}</div> : null}
      </CardBody>
    </Card>
  )
}

