import { useEffect, useMemo, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import { Table, TBody, TD, TH, THead, TR } from '../ui/Table'
import { formatDateTime } from '../lib/format'
import { useAppStore } from '../state/useAppStore'
import type { ParameterKey } from '../data/demo'

type WaterColor =
  | 'Clear'
  | 'Light Green'
  | 'Dark Green'
  | 'Brown'
  | 'Blackish'
  | 'Reddish'
  | 'Other'

const waterColors: WaterColor[] = ['Clear', 'Light Green', 'Dark Green', 'Brown', 'Blackish', 'Reddish', 'Other']

export default function InspectionsPage() {
  const { state, dispatch } = useAppStore()
  const [pondId, setPondId] = useState(state.ponds[0]?.id ?? '')
  const [step, setStep] = useState(1)
  const [geo, setGeo] = useState<{ lat: number; lng: number; accuracy: number } | null>(null)
  const [photos, setPhotos] = useState<File[]>([])
  const previews = useMemo(
    () =>
      photos.map((f) => ({
        key: `${f.name}-${f.size}-${f.lastModified}`,
        url: URL.createObjectURL(f),
      })),
    [photos],
  )
  useEffect(() => {
    return () => {
      for (const p of previews) URL.revokeObjectURL(p.url)
    }
  }, [previews])
  const [waterColor, setWaterColor] = useState<WaterColor>('Clear')
  const [notes, setNotes] = useState('')
  const [behavior, setBehavior] = useState({
    appetiteReduced: false,
    surfaceGasping: false,
    erraticSwimming: false,
    mortalityCount: 0,
  })
  const [bio, setBio] = useState({
    birdNetOk: true,
    crabNetOk: true,
    fencingOk: true,
  })
  const [params, setParams] = useState<Record<ParameterKey, number>>(() => {
    const obj = {} as Record<ParameterKey, number>
    for (const r of state.readings) obj[r.key] = Number(r.value.toFixed(2))
    return obj
  })

  const selectedPond = useMemo(() => state.ponds.find((p) => p.id === pondId) ?? null, [pondId, state.ponds])

  const canProceed1 = Boolean(pondId)
  const canProceed2 = Boolean(geo) && photos.length >= 1

  function captureGps() {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy })
      },
      () => {
        setGeo(null)
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 0 },
    )
  }

  function onPhotosChange(fileList: FileList | null) {
    if (!fileList) return
    const next = Array.from(fileList)
    setPhotos(next)
  }

  function submit() {
    if (!selectedPond) return
    const now = new Date().toISOString()
    const geoVerified = Boolean(geo && geo.accuracy <= 60)
    dispatch({
      type: 'addInspectionLog',
      log: {
        id: `INSP-${Math.floor(10000 + Math.random() * 89999)}`,
        pondId: selectedPond.id,
        pondName: selectedPond.name,
        region: selectedPond.region,
        inspectorId: state.inspectors[0]?.id ?? 'I-001',
        inspectorName: state.inspectors[0]?.name ?? 'Inspector',
        status: 'submitted',
        geoVerified,
        photos: photos.length,
        submittedAt: now,
      },
    })
    setStep(1)
    setGeo(null)
    setPhotos([])
    setNotes('')
    setBehavior({ appetiteReduced: false, surfaceGasping: false, erraticSwimming: false, mortalityCount: 0 })
    setBio({ birdNetOk: true, crabNetOk: true, fencingOk: true })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Inspections</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Mobile-friendly inspection capture with GPS + camera-only proof-of-visit.</p>
        </div>
        <div className="flex gap-2">
          <Badge severity="info">Step {step}/4</Badge>
          <Button variant="ghost" onClick={() => setStep(1)}>
            New inspection
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>New Inspection</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Water params, observations, bio-security, and proof-of-visit.</div>
          </div>
          <div className="hidden gap-2 sm:flex">
            <Button variant="ghost" size="sm" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
              Back
            </Button>
            <Button
              size="sm"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              disabled={(step === 1 && !canProceed1) || (step === 2 && !canProceed2)}
            >
              Next
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid gap-4 xl:grid-cols-[0.55fr_0.45fr]">
            <div className="space-y-4">
              {step === 1 ? (
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">1) Select pond</div>
                  <select
                    value={pondId}
                    onChange={(e) => setPondId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
                  >
                    {state.ponds.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} • {p.region}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">2) Proof of visit (GPS + camera-only)</div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200">GPS capture</div>
                      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        {geo ? (
                          <>
                            Lat {geo.lat.toFixed(5)}, Lng {geo.lng.toFixed(5)}
                            <br />
                            Accuracy: {Math.round(geo.accuracy)} m
                          </>
                        ) : (
                          'Not captured yet'
                        )}
                      </div>
                      <div className="mt-3">
                        <Button onClick={captureGps} size="sm">
                          Capture GPS
                        </Button>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Camera upload</div>
                      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">Camera-only capture enabled (mobile).</div>
                      <input
                        className="mt-3 w-full text-sm text-slate-700 file:mr-3 file:rounded-xl file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white dark:text-slate-200 dark:file:bg-white dark:file:text-slate-900"
                        type="file"
                        accept="image/*"
                        capture="environment"
                        multiple
                        onChange={(e) => onPhotosChange(e.target.files)}
                      />
                      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">{photos.length} selected</div>
                    </div>
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">3) Water parameters + observations</div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {state.readings.map((r) => (
                      <label key={r.key} className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-medium text-slate-700 dark:text-slate-200">{r.label}</div>
                          <Badge severity={r.severity} />
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <input
                            value={String(params[r.key] ?? '')}
                            onChange={(e) => setParams((p) => ({ ...p, [r.key]: Number(e.target.value) }))}
                            type="number"
                            step="0.01"
                            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
                          />
                          <div className="text-xs text-slate-500 dark:text-slate-400">{r.unit}</div>
                        </div>
                        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          Target {r.min}–{r.max} {r.unit}
                        </div>
                      </label>
                    ))}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Water color</div>
                      <select
                        value={waterColor}
                        onChange={(e) => setWaterColor(e.target.value as WaterColor)}
                        className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
                      >
                        {waterColors.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">Track visual changes across visits.</div>
                    </label>
                    <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Fish behavior</div>
                      <div className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={behavior.appetiteReduced} onChange={(e) => setBehavior((b) => ({ ...b, appetiteReduced: e.target.checked }))} />
                          Appetite reduced
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={behavior.surfaceGasping} onChange={(e) => setBehavior((b) => ({ ...b, surfaceGasping: e.target.checked }))} />
                          Surface gasping
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={behavior.erraticSwimming} onChange={(e) => setBehavior((b) => ({ ...b, erraticSwimming: e.target.checked }))} />
                          Erratic swimming
                        </label>
                        <label className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 dark:text-slate-400">Mortality</span>
                          <input
                            type="number"
                            min={0}
                            value={behavior.mortalityCount}
                            onChange={(e) => setBehavior((b) => ({ ...b, mortalityCount: Number(e.target.value) }))}
                            className="h-9 w-28 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {step === 4 ? (
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">4) Bio-security checks + notes</div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Bird net</div>
                      <div className="mt-2 flex gap-2">
                        <Button variant={bio.birdNetOk ? 'secondary' : 'ghost'} size="sm" onClick={() => setBio((b) => ({ ...b, birdNetOk: true }))} type="button">
                          OK
                        </Button>
                        <Button variant={!bio.birdNetOk ? 'danger' : 'ghost'} size="sm" onClick={() => setBio((b) => ({ ...b, birdNetOk: false }))} type="button">
                          Not OK
                        </Button>
                      </div>
                    </label>
                    <label className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Crab net</div>
                      <div className="mt-2 flex gap-2">
                        <Button variant={bio.crabNetOk ? 'secondary' : 'ghost'} size="sm" onClick={() => setBio((b) => ({ ...b, crabNetOk: true }))} type="button">
                          OK
                        </Button>
                        <Button variant={!bio.crabNetOk ? 'danger' : 'ghost'} size="sm" onClick={() => setBio((b) => ({ ...b, crabNetOk: false }))} type="button">
                          Not OK
                        </Button>
                      </div>
                    </label>
                    <label className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Fencing</div>
                      <div className="mt-2 flex gap-2">
                        <Button variant={bio.fencingOk ? 'secondary' : 'ghost'} size="sm" onClick={() => setBio((b) => ({ ...b, fencingOk: true }))} type="button">
                          OK
                        </Button>
                        <Button variant={!bio.fencingOk ? 'danger' : 'ghost'} size="sm" onClick={() => setBio((b) => ({ ...b, fencingOk: false }))} type="button">
                          Not OK
                        </Button>
                      </div>
                    </label>
                  </div>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="h-28 w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
                    placeholder="Notes (treatments, incidents, unusual odor, water color context, etc.)"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={submit}>Submit inspection</Button>
                    <Button variant="ghost" onClick={() => setStep(3)}>
                      Review params
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">Quick summary</div>
                <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  <div>
                    Pond: <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPond?.name ?? '-'}</span>
                  </div>
                  <div className="mt-1">Water color: {waterColor}</div>
                  <div className="mt-1">Proof: {geo ? 'GPS captured' : 'GPS pending'} • {photos.length} photo(s)</div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">Photos</div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {previews.slice(0, 6).map((p) => (
                    <img
                      key={p.key}
                      src={p.url}
                      alt=""
                      className="h-20 w-full rounded-xl object-cover ring-1 ring-inset ring-slate-200 dark:ring-slate-800"
                    />
                  ))}
                </div>
                {photos.length > 6 ? <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">+{photos.length - 6} more</div> : null}
              </div>

              <div className="flex gap-2 sm:hidden">
                <Button variant="ghost" className="flex-1" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
                  Back
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  disabled={(step === 1 && !canProceed1) || (step === 2 && !canProceed2)}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Inspection Logs</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Recent submissions with geo-verification and photo counts.</div>
          </div>
          <Button variant="ghost" size="sm">
            Advanced filters
          </Button>
        </CardHeader>
        <CardBody>
          <Table>
            <THead>
              <TR>
                <TH>Inspection</TH>
                <TH>Pond</TH>
                <TH>Inspector</TH>
                <TH>Status</TH>
                <TH>Geo</TH>
                <TH>Photos</TH>
                <TH>Submitted</TH>
              </TR>
            </THead>
            <TBody>
              {state.inspectionLogs.slice(0, 12).map((l) => (
                <TR key={l.id}>
                  <TD className="font-medium">{l.id}</TD>
                  <TD>
                    <div className="font-medium">{l.pondName}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{l.region}</div>
                  </TD>
                  <TD>{l.inspectorName}</TD>
                  <TD className="text-xs font-semibold text-slate-700 dark:text-slate-200">{l.status.toUpperCase()}</TD>
                  <TD>{l.geoVerified ? <Badge severity="safe">Verified</Badge> : <Badge severity="watch">Pending</Badge>}</TD>
                  <TD>{l.photos}</TD>
                  <TD className="text-slate-600 dark:text-slate-300">{formatDateTime(l.submittedAt)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  )
}
