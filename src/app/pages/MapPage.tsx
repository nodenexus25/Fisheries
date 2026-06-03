import { useMemo, useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { useAppStore } from '../state/useAppStore'
import { formatDateTime } from '../lib/format'

function sevColor(sev: 'safe' | 'watch' | 'critical' | 'info') {
  if (sev === 'safe') return '#22c55e'
  if (sev === 'watch') return '#f59e0b'
  if (sev === 'critical') return '#ef4444'
  return '#0ea5e9'
}

export default function MapPage() {
  const { state } = useAppStore()
  const [selectedPondId, setSelectedPondId] = useState<string | null>(null)

  const selectedPond = useMemo(() => state.ponds.find((p) => p.id === selectedPondId) ?? null, [selectedPondId, state.ponds])

  const center = useMemo(() => {
    const p = state.ponds[0]
    return p ? ([p.lat, p.lng] as [number, number]) : ([18.507, 74.302] as [number, number])
  }, [state.ponds])

  const pondLogs = useMemo(() => {
    if (!selectedPond) return []
    return state.inspectionLogs.filter((l) => l.pondId === selectedPond.id).slice(0, 8)
  }, [selectedPond, state.inspectionLogs])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">GPS Pond Map</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Geo-tagged pond locations and inspection pins with status coloring.</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <Card className="overflow-hidden">
          <div className="h-[520px] w-full">
            <MapContainer center={center} zoom={15} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {state.ponds.map((p) => (
                <CircleMarker
                  key={p.id}
                  center={[p.lat, p.lng]}
                  radius={12}
                  pathOptions={{ color: sevColor(p.status), fillColor: sevColor(p.status), fillOpacity: 0.8 }}
                  eventHandlers={{
                    click: () => setSelectedPondId(p.id),
                  }}
                >
                  <Popup>
                    <div className="space-y-1">
                      <div className="font-semibold">{p.name}</div>
                      <div className="text-xs text-slate-600">Region: {p.region}</div>
                      <div className="text-xs text-slate-600">Stock: {p.fishStockCount.toLocaleString('en-IN')}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Pond Drawer</CardTitle>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Select a pond marker to view latest status.</div>
            </div>
            {selectedPond ? (
              <Badge severity={selectedPond.status}>{selectedPond.status.toUpperCase()}</Badge>
            ) : (
              <Badge severity="info">Select pond</Badge>
            )}
          </CardHeader>
          <CardBody>
            {!selectedPond ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
                Tap a pond marker to open pond details and inspection history.
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{selectedPond.name}</div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{selectedPond.region}</div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Fish Stock</div>
                    <div className="mt-1 text-sm font-semibold">{selectedPond.fishStockCount.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Avg WQ Score</div>
                    <div className="mt-1 text-sm font-semibold">{selectedPond.avgWaterQualityScore}/100</div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Latest inspections</div>
                  <div className="mt-2 space-y-2">
                    {pondLogs.length === 0 ? (
                      <div className="text-sm text-slate-500 dark:text-slate-400">No inspections yet.</div>
                    ) : (
                      pondLogs.map((l) => (
                        <div key={l.id} className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-900/50">
                          <div>
                            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{l.inspectorName}</div>
                            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDateTime(l.submittedAt)}</div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge severity={l.geoVerified ? 'safe' : 'watch'}>{l.geoVerified ? 'Geo OK' : 'Geo Pending'}</Badge>
                            <div className="text-xs text-slate-500 dark:text-slate-400">{l.photos} photos</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="ghost">Directions</Button>
                  <Button>Start inspection</Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
