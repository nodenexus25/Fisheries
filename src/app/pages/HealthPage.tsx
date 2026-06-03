import { useMemo, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { Table, TBody, TD, TH, THead, TR } from '../ui/Table'
import { formatDateTime } from '../lib/format'
import { useAppStore } from '../state/useAppStore'

type HealthRecord = {
  id: string
  pondId: string
  pondName: string
  type: 'Infection' | 'Injury'
  detail: string
  severity: 'safe' | 'watch' | 'critical' | 'info'
  count: number
  at: string
}

export default function HealthPage() {
  const { state } = useAppStore()
  const [pondId, setPondId] = useState('all')

  const ponds = useMemo(() => [{ id: 'all', name: 'All ponds' }, ...state.ponds.map((p) => ({ id: p.id, name: p.name }))], [state.ponds])

  const records: HealthRecord[] = useMemo(
    () => [
      { id: 'H-1001', pondId: 'P-003', pondName: 'Pond B1', type: 'Infection', detail: 'Gill irritation (suspected)', severity: 'watch', count: 14, at: '2026-05-11T06:40:00.000Z' },
      { id: 'H-1002', pondId: 'P-003', pondName: 'Pond B1', type: 'Injury', detail: 'Net abrasion', severity: 'info', count: 9, at: '2026-05-12T13:15:00.000Z' },
      { id: 'H-1003', pondId: 'P-001', pondName: 'Pond A1', type: 'Infection', detail: 'Fungal spots observed', severity: 'critical', count: 6, at: '2026-05-13T08:05:00.000Z' },
    ],
    [],
  )

  const filtered = useMemo(() => (pondId === 'all' ? records : records.filter((r) => r.pondId === pondId)), [pondId, records])
  const timeline = useMemo(() => (pondId === 'all' ? state.inspectionLogs : state.inspectionLogs.filter((l) => l.pondId === pondId)), [pondId, state.inspectionLogs])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Fish Health Grading</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Infection records, injury logs, and fish size categorization per pond.</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={pondId}
            onChange={(e) => setPondId(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
          >
            {ponds.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <Button size="sm">Add record</Button>
        </div>
      </div>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Health Grade</CardTitle>
            <Badge severity="watch">B</Badge>
          </CardHeader>
          <CardBody>
            <div className="text-sm text-slate-600 dark:text-slate-300">
              Grade is computed from infection/injury severity and recurrence (placeholder).
            </div>
            <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-900/50 dark:text-slate-300">
              Action: prioritize bio-security fixes and stabilize DO/ammonia for breached ponds.
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Size Categorization</CardTitle>
            <Badge severity="info">Small/Med/Large</Badge>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Small</div>
                <div className="mt-1 text-lg font-semibold">24%</div>
              </div>
              <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Medium</div>
                <div className="mt-1 text-lg font-semibold">58%</div>
              </div>
              <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Large</div>
                <div className="mt-1 text-lg font-semibold">18%</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">Categorization inputs come from sampling visits (future).</div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Bio-security Score</CardTitle>
            <Badge severity="info">Placeholder</Badge>
          </CardHeader>
          <CardBody>
            <div className="text-sm text-slate-600 dark:text-slate-300">Bird net, crab net, fencing compliance aggregated across visits.</div>
            <div className="mt-3 rounded-2xl border border-dashed border-slate-300 p-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
              Panel reserved for compliance trend + exceptions.
            </div>
          </CardBody>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Infection & Injury Logs</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Structured records with evidence photos (per visit).</div>
          </div>
          <Button variant="ghost" size="sm">
            Export
          </Button>
        </CardHeader>
        <CardBody>
          <Table>
            <THead>
              <TR>
                <TH>Record</TH>
                <TH>Pond</TH>
                <TH>Type</TH>
                <TH>Detail</TH>
                <TH>Count</TH>
                <TH>Severity</TH>
                <TH>Time</TH>
              </TR>
            </THead>
            <TBody>
              {filtered.map((r) => (
                <TR key={r.id}>
                  <TD className="font-medium">{r.id}</TD>
                  <TD>{r.pondName}</TD>
                  <TD className="text-xs font-semibold text-slate-700 dark:text-slate-200">{r.type}</TD>
                  <TD>{r.detail}</TD>
                  <TD>{r.count}</TD>
                  <TD>
                    <Badge severity={r.severity}>{r.severity.toUpperCase()}</Badge>
                  </TD>
                  <TD className="text-slate-600 dark:text-slate-300">{formatDateTime(r.at)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Timeline-based Inspection History</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Visit timeline with photo gallery placeholders.</div>
          </div>
          <Button variant="ghost" size="sm">
            Open gallery
          </Button>
        </CardHeader>
        <CardBody>
          <div className="space-y-3">
            {timeline.slice(0, 8).map((l) => (
              <div key={l.id} className="flex gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gradient-to-br from-teal-400 to-sky-500" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {l.pondName} • {l.inspectorName}
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDateTime(l.submittedAt)}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge severity={l.geoVerified ? 'safe' : 'watch'}>{l.geoVerified ? 'Geo verified' : 'Geo pending'}</Badge>
                      <Badge severity="info">{l.photos} photos</Badge>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {Array.from({ length: Math.min(4, l.photos) }).map((_, i) => (
                      <div key={i} className="h-16 rounded-xl bg-slate-100 ring-1 ring-inset ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-800" />
                    ))}
                    {l.photos === 0 ? <div className="col-span-4 text-sm text-slate-500 dark:text-slate-400">No photos attached</div> : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
