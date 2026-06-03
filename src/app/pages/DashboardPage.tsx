import { useMemo } from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card'
import KpiCard from '../ui/KpiCard'
import ParameterWidget from '../ui/ParameterWidget'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { Table, TBody, TD, TH, THead, TR } from '../ui/Table'
import { formatDateTime, formatNumber } from '../lib/format'
import { useAppStore } from '../state/useAppStore'

export default function DashboardPage() {
  const { state } = useAppStore()

  const kpis = useMemo(() => {
    const totalPonds = state.ponds.length
    const criticalAlerts = state.alerts.filter((a) => a.severity === 'critical').length
    const activeInspections = state.inspectionLogs.filter((l) => l.status === 'draft').length
    const pendingReports = state.inspectionLogs.filter((l) => l.status !== 'reviewed').length
    const fishStockCount = state.ponds.reduce((sum, p) => sum + p.fishStockCount, 0)
    const avgWq =
      state.ponds.length === 0 ? 0 : Math.round(state.ponds.reduce((sum, p) => sum + p.avgWaterQualityScore, 0) / state.ponds.length)
    return { totalPonds, criticalAlerts, activeInspections, pendingReports, fishStockCount, avgWq }
  }, [state.alerts, state.inspectionLogs, state.ponds])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-balance text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Operations Overview</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Real-time monitoring, inspections, and analytics for Sanjivani Sugar Factory fisheries.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Ponds" value={formatNumber(kpis.totalPonds)} subtext="Registered ponds" accent="sky" />
        <KpiCard label="Active Inspections" value={formatNumber(kpis.activeInspections)} subtext="Draft / in progress" accent="teal" />
        <KpiCard label="Critical Alerts" value={formatNumber(kpis.criticalAlerts)} subtext="Immediate action required" accent="red" />
        <KpiCard label="Fish Stock Count" value={formatNumber(kpis.fishStockCount)} subtext="Estimated total" accent="sky" />
        <KpiCard label="Avg Water Quality Score" value={`${kpis.avgWq}/100`} subtext="Pond average" accent="teal" />
        <KpiCard label="Pending Reports" value={formatNumber(kpis.pendingReports)} subtext="Awaiting review/export" accent="amber" />
      </section>

      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Live Parameter Monitoring</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Threshold bands and breach indicators update automatically.</p>
          </div>
          <div className="hidden gap-2 sm:flex">
            <Badge severity="safe">Safe</Badge>
            <Badge severity="watch">Watch</Badge>
            <Badge severity="critical">Critical</Badge>
          </div>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {state.readings.map((r) => (
            <ParameterWidget key={r.key} reading={r} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Critical & Watch Alerts</CardTitle>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Auto-ranked by severity and recency</div>
            </div>
            <Button variant="ghost" size="sm">
              View all
            </Button>
          </CardHeader>
          <CardBody>
            <Table>
              <THead>
                <TR>
                  <TH>Pond</TH>
                  <TH>Parameter</TH>
                  <TH>Value</TH>
                  <TH>Severity</TH>
                  <TH>Time</TH>
                </TR>
              </THead>
              <TBody>
                {state.alerts.map((a) => (
                  <TR key={a.id}>
                    <TD>
                      <div className="font-medium">{a.pondName}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{a.region}</div>
                    </TD>
                    <TD>{a.parameter}</TD>
                    <TD className="font-medium">{a.valueText}</TD>
                    <TD>
                      <Badge severity={a.severity} />
                    </TD>
                    <TD className="text-slate-600 dark:text-slate-300">{formatDateTime(a.at)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent Inspection Logs</CardTitle>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Geo-verified + proof-of-visit photo counts</div>
            </div>
            <Button variant="ghost" size="sm">
              Open module
            </Button>
          </CardHeader>
          <CardBody>
            <Table>
              <THead>
                <TR>
                  <TH>Pond</TH>
                  <TH>Inspector</TH>
                  <TH>Status</TH>
                  <TH>Geo</TH>
                  <TH>Photos</TH>
                  <TH>Submitted</TH>
                </TR>
              </THead>
              <TBody>
                {state.inspectionLogs.slice(0, 8).map((l) => (
                  <TR key={l.id}>
                    <TD>
                      <div className="font-medium">{l.pondName}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{l.region}</div>
                    </TD>
                    <TD>{l.inspectorName}</TD>
                    <TD>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{l.status.toUpperCase()}</span>
                    </TD>
                    <TD>{l.geoVerified ? <Badge severity="safe">Verified</Badge> : <Badge severity="watch">Pending</Badge>}</TD>
                    <TD>{l.photos}</TD>
                    <TD className="text-slate-600 dark:text-slate-300">{formatDateTime(l.submittedAt)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardBody>
        </Card>
      </section>
    </div>
  )
}
