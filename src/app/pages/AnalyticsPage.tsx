import { useMemo, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart } from 'recharts'
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { demoABW } from '../data/demo'
import { useAppStore } from '../state/useAppStore'

type FeedRec = {
  grade: 'Starter' | 'Grower' | 'Finisher' | 'Hold/Reduce'
  feedPct: number
  notes: string
}

function computeFeedRec(args: { abw: number; hasCritical: boolean; appetiteReduced: boolean }): FeedRec {
  if (args.hasCritical) {
    return { grade: 'Hold/Reduce', feedPct: 0.6, notes: 'Critical water quality breach. Stabilize parameters before feeding aggressively.' }
  }
  const base =
    args.abw < 50 ? { grade: 'Starter' as const, feedPct: 3.5 } : args.abw < 120 ? { grade: 'Grower' as const, feedPct: 2.4 } : { grade: 'Finisher' as const, feedPct: 1.8 }
  const feedPct = args.appetiteReduced ? Math.max(0.8, base.feedPct - 0.6) : base.feedPct
  return { grade: base.grade, feedPct, notes: args.appetiteReduced ? 'Appetite reduced. Lower feed percentage and observe behavior.' : 'Normal feeding based on ABW band.' }
}

export default function AnalyticsPage() {
  const { state } = useAppStore()
  const [pondId, setPondId] = useState(state.ponds[0]?.id ?? '')

  const pond = useMemo(() => state.ponds.find((p) => p.id === pondId) ?? null, [pondId, state.ponds])
  const latestABW = demoABW[demoABW.length - 1]?.abw ?? 0
  const hasCritical = state.readings.some((r) => r.severity === 'critical')

  const feedRec = useMemo(() => computeFeedRec({ abw: latestABW, hasCritical, appetiteReduced: false }), [hasCritical, latestABW])

  const biomass = useMemo(() => {
    const stock = pond?.fishStockCount ?? 0
    const survivalRate = 0.86
    const abwG = latestABW
    const biomassKg = (stock * survivalRate * abwG) / 1000
    return { survivalRate, biomassKg }
  }, [latestABW, pond?.fishStockCount])

  const feedSeries = useMemo(() => {
    const base = feedRec.feedPct
    return demoABW.map((p, idx) => ({
      date: p.date.slice(5),
      feedPct: Number((base + (idx % 2 === 0 ? 0.1 : -0.08)).toFixed(2)),
    }))
  }, [feedRec.feedPct])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Fishery Analytics</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Biomass, survival, ABW trends, and feed-grade recommendations.</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={pondId}
            onChange={(e) => setPondId(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
          >
            {state.ponds.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} • {p.region}
              </option>
            ))}
          </select>
          <Button variant="ghost">Export</Button>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Biomass (est.)</CardTitle>
            <Badge severity="info">Kg</Badge>
          </CardHeader>
          <CardBody>
            <div className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{Math.round(biomass.biomassKg).toLocaleString('en-IN')}</div>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">Stock × ABW × Survival</div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Survival Rate</CardTitle>
            <Badge severity="safe">Calculated</Badge>
          </CardHeader>
          <CardBody>
            <div className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{Math.round(biomass.survivalRate * 100)}%</div>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">Based on mortalities + harvest (placeholder)</div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>ABW</CardTitle>
            <Badge severity="info">g</Badge>
          </CardHeader>
          <CardBody>
            <div className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{latestABW} g</div>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">Average Body Weight tracking</div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Feed Grade</CardTitle>
            <Badge severity={hasCritical ? 'critical' : 'safe'}>{feedRec.grade}</Badge>
          </CardHeader>
          <CardBody>
            <div className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{feedRec.feedPct.toFixed(1)}% BW/day</div>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">{feedRec.notes}</div>
          </CardBody>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>ABW Trend (pond-wise)</CardTitle>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Historical ABW points (demo data)</div>
            </div>
            <Badge severity="info">{pond?.name ?? 'Pond'}</Badge>
          </CardHeader>
          <CardBody className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={demoABW.map((p) => ({ date: p.date.slice(5), abw: p.abw }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.35)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="abw" stroke="#0EA5A4" strokeWidth={3} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Feed Percentage</CardTitle>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Recommended feed % body weight per day</div>
            </div>
            <Badge severity="info">%</Badge>
          </CardHeader>
          <CardBody className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={feedSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.35)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="feedPct" stroke="#0284C7" fill="#0284C7" fillOpacity={0.18} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Pond-wise Historical Trends</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Future-ready panel: correlate water quality, ABW, and feeding.</div>
          </div>
          <Button variant="ghost" size="sm">
            Add overlay
          </Button>
        </CardHeader>
        <CardBody>
          <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
            Placeholder for multi-series pond timeline: pH/DO/ammonia + ABW + feed % + alerts.
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
