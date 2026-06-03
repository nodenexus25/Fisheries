import { useMemo, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import { Table, TBody, TD, TH, THead, TR } from '../ui/Table'
import { formatDateTime } from '../lib/format'
import { useAppStore } from '../state/useAppStore'

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function ReportsPage() {
  const { state } = useAppStore()
  const [region, setRegion] = useState('all')
  const [pondId, setPondId] = useState('all')
  const [inspector, setInspector] = useState('all')

  const regions = useMemo(() => ['all', ...Array.from(new Set(state.ponds.map((p) => p.region)))], [state.ponds])
  const ponds = useMemo(
    () => [{ id: 'all', label: 'All ponds' }, ...state.ponds.map((p) => ({ id: p.id, label: `${p.name} • ${p.region}` }))],
    [state.ponds],
  )
  const inspectors = useMemo(
    () => [{ id: 'all', label: 'All inspectors' }, ...state.inspectors.map((i) => ({ id: i.name, label: `${i.name} • ${i.region}` }))],
    [state.inspectors],
  )

  const filtered = useMemo(() => {
    return state.inspectionLogs.filter((l) => {
      if (region !== 'all' && l.region !== region) return false
      if (pondId !== 'all' && l.pondId !== pondId) return false
      if (inspector !== 'all' && l.inspectorName !== inspector) return false
      return true
    })
  }, [inspector, pondId, region, state.inspectionLogs])

  function exportExcel() {
    const headers = ['InspectionId', 'PondId', 'PondName', 'Region', 'Inspector', 'Status', 'GeoVerified', 'Photos', 'SubmittedAt']
    const escapeCsv = (v: unknown) => {
      const s = String(v ?? '')
      if (/[",\r\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`
      return s
    }
    const lines = [
      headers.join(','),
      ...filtered.map((l) =>
        [
          l.id,
          l.pondId,
          l.pondName,
          l.region,
          l.inspectorName,
          l.status,
          l.geoVerified ? 'Yes' : 'No',
          l.photos,
          l.submittedAt,
        ]
          .map(escapeCsv)
          .join(','),
      ),
    ]
    const csv = lines.join('\r\n')
    downloadBlob(`SSFF_Inspection_Logs_${new Date().toISOString().slice(0, 10)}.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  }

  async function exportPdf(template: 'Monthly Compliance' | 'Critical Incident' | 'Inspection Register') {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
    doc.setFontSize(14)
    doc.text('Sanjivani Sugar Factory — Fishery Inspection Report', 40, 40)
    doc.setFontSize(10)
    doc.text(`Template: ${template}`, 40, 60)
    doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 40, 74)

    autoTable(doc, {
      head: [['Inspection', 'Pond', 'Region', 'Inspector', 'Status', 'Geo', 'Photos', 'Submitted']],
      body: filtered.slice(0, 40).map((l) => [
        l.id,
        l.pondName,
        l.region,
        l.inspectorName,
        l.status.toUpperCase(),
        l.geoVerified ? 'Verified' : 'Pending',
        String(l.photos),
        new Date(l.submittedAt).toLocaleString('en-IN'),
      ]),
      startY: 92,
      styles: { fontSize: 9, cellPadding: 6 },
      headStyles: { fillColor: [2, 132, 199] },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      margin: { left: 40, right: 40 },
    })

    const blob = doc.output('blob')
    downloadBlob(`SSFF_${template.replaceAll(' ', '_')}_${new Date().toISOString().slice(0, 10)}.pdf`, blob)
  }

  if (state.role !== 'admin') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Reports & Exports</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Exports are restricted to Admin accounts.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Access Restricted</CardTitle>
            <Badge severity="watch">Admin only</Badge>
          </CardHeader>
          <CardBody>
            <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
              Switch role to Admin to generate PDF/Excel reports for authority sharing.
            </div>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Reports & Exports</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Advanced filtering and downloadable PDF/Excel for authority sharing.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => exportPdf('Inspection Register')}>Download PDF</Button>
          <Button variant="secondary" onClick={exportExcel}>
            Download Excel
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Advanced Filters</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Filter by pond, region, and inspector. Date filters can be connected to real data.</div>
          </div>
          <Badge severity="info">{filtered.length} rows</Badge>
        </CardHeader>
        <CardBody>
          <div className="grid gap-3 md:grid-cols-3">
            <label className="space-y-2">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Region</div>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
              >
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r === 'all' ? 'All regions' : r}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Pond</div>
              <select
                value={pondId}
                onChange={(e) => setPondId(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
              >
                {ponds.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-200">Inspector</div>
              <select
                value={inspector}
                onChange={(e) => setInspector(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
              >
                {inspectors.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => exportPdf('Monthly Compliance')}>
              Monthly Compliance PDF
            </Button>
            <Button variant="ghost" onClick={() => exportPdf('Critical Incident')}>
              Critical Incident PDF
            </Button>
            <Button variant="ghost" onClick={() => exportPdf('Inspection Register')}>
              Inspection Register PDF
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Preview</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Export snapshot uses current filters.</div>
          </div>
          <Badge severity="info">Authority-ready</Badge>
        </CardHeader>
        <CardBody>
          <Table>
            <THead>
              <TR>
                <TH>Inspection</TH>
                <TH>Pond</TH>
                <TH>Region</TH>
                <TH>Inspector</TH>
                <TH>Status</TH>
                <TH>Geo</TH>
                <TH>Photos</TH>
                <TH>Submitted</TH>
              </TR>
            </THead>
            <TBody>
              {filtered.slice(0, 12).map((l) => (
                <TR key={l.id}>
                  <TD className="font-medium">{l.id}</TD>
                  <TD>{l.pondName}</TD>
                  <TD>{l.region}</TD>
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
