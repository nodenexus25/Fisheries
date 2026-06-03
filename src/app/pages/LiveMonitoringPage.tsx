import { useMemo, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card'
import ParameterWidget from '../ui/ParameterWidget'
import Badge from '../ui/Badge'
import { Table, TBody, TD, TH, THead, TR } from '../ui/Table'
import Button from '../ui/Button'
import { formatDateTime } from '../lib/format'
import { useAppStore } from '../state/useAppStore'

export default function LiveMonitoringPage() {
  const { state } = useAppStore()
  const [onlyBreached, setOnlyBreached] = useState(true)
  const [region, setRegion] = useState('all')

  const regions = useMemo(() => ['all', ...Array.from(new Set(state.ponds.map((p) => p.region)))], [state.ponds])

  const filteredAlerts = useMemo(() => {
    const byRegion = region === 'all' ? state.alerts : state.alerts.filter((a) => a.region === region)
    return onlyBreached ? byRegion.filter((a) => a.severity !== 'safe') : byRegion
  }, [onlyBreached, region, state.alerts])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Live Monitoring</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Real-time parameter widgets and breach-aware alert center.</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === 'all' ? 'All regions' : r}
              </option>
            ))}
          </select>
          <Button variant={onlyBreached ? 'secondary' : 'ghost'} onClick={() => setOnlyBreached((v) => !v)}>
            Only breached
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {state.readings.map((r) => (
          <ParameterWidget key={r.key} reading={r} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Alert Center</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Acknowledge, assign inspections, and export evidence.</div>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm">
              Acknowledge all
            </Button>
            <Button size="sm">Assign inspection</Button>
          </div>
        </CardHeader>
        <CardBody>
          <Table>
            <THead>
              <TR>
                <TH>Pond</TH>
                <TH>Parameter</TH>
                <TH>Value</TH>
                <TH>Severity</TH>
                <TH>Timestamp</TH>
                <TH>Action</TH>
              </TR>
            </THead>
            <TBody>
              {filteredAlerts.map((a) => (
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
                  <TD>
                    <Button variant="ghost" size="sm">
                      Create task
                    </Button>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  )
}
