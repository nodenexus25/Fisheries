import { useMemo } from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import { useAppStore } from '../state/useAppStore'
import type { ParameterKey } from '../data/demo'

const keyLabel: Record<ParameterKey, string> = {
  pH: 'pH',
  alkalinity: 'Alkalinity',
  hardness: 'Hardness',
  tds: 'TDS',
  ammonia: 'Ammonia',
  nitrite: 'Nitrite',
  nitrate: 'Nitrate',
  dissolvedOxygen: 'Dissolved Oxygen',
}

export default function SettingsPage() {
  const { state, dispatch } = useAppStore()
  const keys = useMemo(() => Object.keys(state.thresholds) as ParameterKey[], [state.thresholds])

  if (state.role !== 'admin') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Settings</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Threshold management is restricted to Admin accounts.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Access Restricted</CardTitle>
            <Badge severity="watch">Admin only</Badge>
          </CardHeader>
          <CardBody>
            <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
              Switch role to Admin to modify thresholds and integration settings.
            </div>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Threshold management, access policies, and IoT integration placeholders.</p>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Threshold Management</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Configure safe bands and watch zones. Changes persist in local storage.</div>
          </div>
          <Badge severity="info">Global defaults</Badge>
        </CardHeader>
        <CardBody>
          <div className="grid gap-3">
            {keys.map((k) => {
              const t = state.thresholds[k]
              return (
                <div key={k} className="grid gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{keyLabel[k]}</div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Watch band: {Math.round(t.warnBandPct * 100)}% near limits</div>
                  </div>
                  <label className="space-y-2">
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Min</div>
                    <input
                      value={t.min}
                      onChange={(e) => dispatch({ type: 'setThreshold', key: k, threshold: { ...t, min: Number(e.target.value) } })}
                      type="number"
                      step="0.01"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
                    />
                  </label>
                  <label className="space-y-2">
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Max</div>
                    <input
                      value={t.max}
                      onChange={(e) => dispatch({ type: 'setThreshold', key: k, threshold: { ...t, max: Number(e.target.value) } })}
                      type="number"
                      step="0.01"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
                    />
                  </label>
                  <label className="space-y-2">
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Warn band %</div>
                    <input
                      value={Math.round(t.warnBandPct * 100)}
                      onChange={(e) =>
                        dispatch({
                          type: 'setThreshold',
                          key: k,
                          threshold: { ...t, warnBandPct: Math.min(0.35, Math.max(0.01, Number(e.target.value) / 100)) },
                        })
                      }
                      type="number"
                      min={1}
                      max={35}
                      step={1}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
                    />
                  </label>
                </div>
              )
            })}
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Role-Based Access</CardTitle>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Admin/Inspector policy matrix (placeholder).</div>
            </div>
            <Badge severity="info">RBAC</Badge>
          </CardHeader>
          <CardBody>
            <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
              Define permissions: threshold edits, exports, inspector management, and assignment workflows.
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>IoT Sensor Integration</CardTitle>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Live sync placeholders for future device onboarding.</div>
            </div>
            <Badge severity="info">Future-ready</Badge>
          </CardHeader>
          <CardBody>
            <div className="space-y-3">
              {state.ponds.map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{p.name}</div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Device: Not linked • Last heartbeat: —</div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      Configure
                    </Button>
                    <Button size="sm">Link device</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
