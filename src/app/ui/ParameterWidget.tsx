import Badge from './Badge'
import { Card, CardBody, CardHeader, CardTitle } from './Card'
import type { ParameterReading } from '../data/demo'

function severityDot(sev: ParameterReading['severity']) {
  if (sev === 'safe') return 'bg-emerald-500'
  if (sev === 'watch') return 'bg-amber-500'
  if (sev === 'critical') return 'bg-red-500'
  return 'bg-sky-500'
}

export default function ParameterWidget({ reading }: { reading: ParameterReading }) {
  const values = reading.trend.slice(-24)
  const minV = Math.min(...values)
  const maxV = Math.max(...values)
  const span = Math.max(1e-9, maxV - minV)
  const w = 112
  const h = 48
  const pad = 3
  const gid = `ssffSparkFill-${reading.key}`
  const points = values
    .map((v, i) => {
      const x = pad + (i / Math.max(1, values.length - 1)) * (w - pad * 2)
      const y = pad + (1 - (v - minV) / span) * (h - pad * 2)
      return `${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(' ')
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="min-w-0">
          <CardTitle className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${severityDot(reading.severity)}`} />
            <span className="truncate">{reading.label}</span>
          </CardTitle>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Threshold {reading.min}–{reading.max} {reading.unit}
          </div>
        </div>
        <Badge severity={reading.severity} />
      </CardHeader>
      <CardBody className="pt-0">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {reading.value.toFixed(reading.key === 'pH' ? 2 : 2)} {reading.unit}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Live sync</div>
          </div>
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="h-12 w-28">
            <defs>
              <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0EA5A4" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#0EA5A4" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polyline points={points} fill="none" stroke="#0EA5A4" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />
            <polygon points={`${points} ${w - pad},${h - pad} ${pad},${h - pad}`} fill={`url(#${gid})`} />
          </svg>
        </div>
      </CardBody>
    </Card>
  )
}
