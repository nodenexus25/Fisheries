import { useMemo } from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import { Table, TBody, TD, TH, THead, TR } from '../ui/Table'
import { formatDateTime } from '../lib/format'
import { useAppStore } from '../state/useAppStore'

export default function InspectorsPage() {
  const { state } = useAppStore()

  const summary = useMemo(() => {
    const active = state.inspectors.filter((i) => i.status === 'active').length
    const checkedIn = state.inspectors.filter((i) => Boolean(i.todayCheckIn) && !i.todayCheckOut).length
    const visits = state.inspectors.reduce((sum, i) => sum + i.visitsToday, 0)
    return { active, checkedIn, visits }
  }, [state.inspectors])

  if (state.role !== 'admin') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Inspector Management</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Management actions are restricted to Admin accounts.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Access Restricted</CardTitle>
            <Badge severity="watch">Admin only</Badge>
          </CardHeader>
          <CardBody>
            <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
              Switch role to Admin to add inspectors, assign roles, and export attendance/activity reports.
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
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Inspector Management</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Role-based access, attendance tracking, and recent activity.</p>
        </div>
        <div className="flex gap-2">
          <Badge severity="info">{summary.active} active</Badge>
          <Badge severity="safe">{summary.checkedIn} checked-in</Badge>
          <Badge severity="info">{summary.visits} visits today</Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Inspectors</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Attendance and activity tracking for field operations.</div>
          </div>
          <div className="flex gap-2">
            <Button size="sm">Add inspector</Button>
            <Button variant="ghost" size="sm">
              Export roster
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <Table>
            <THead>
              <TR>
                <TH>Inspector</TH>
                <TH>Region</TH>
                <TH>Status</TH>
                <TH>Check-in</TH>
                <TH>Check-out</TH>
                <TH>Visits</TH>
                <TH>Last seen</TH>
                <TH>Access</TH>
              </TR>
            </THead>
            <TBody>
              {state.inspectors.map((i) => (
                <TR key={i.id}>
                  <TD>
                    <div className="font-medium">{i.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{i.phone}</div>
                  </TD>
                  <TD>{i.region}</TD>
                  <TD>{i.status === 'active' ? <Badge severity="safe">Active</Badge> : <Badge severity="watch">Inactive</Badge>}</TD>
                  <TD className="text-slate-600 dark:text-slate-300">{i.todayCheckIn ? formatDateTime(i.todayCheckIn) : '-'}</TD>
                  <TD className="text-slate-600 dark:text-slate-300">{i.todayCheckOut ? formatDateTime(i.todayCheckOut) : '-'}</TD>
                  <TD>{i.visitsToday}</TD>
                  <TD className="text-slate-600 dark:text-slate-300">{formatDateTime(i.lastSeenAt)}</TD>
                  <TD className="text-xs font-semibold text-slate-700 dark:text-slate-200">{i.role.toUpperCase()}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Recent Inspection Activity</CardTitle>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Quick view of compliance and proof-of-visit coverage.</div>
          </div>
          <Button variant="ghost" size="sm">
            View logs
          </Button>
        </CardHeader>
        <CardBody>
          <Table>
            <THead>
              <TR>
                <TH>Pond</TH>
                <TH>Inspector</TH>
                <TH>Geo</TH>
                <TH>Photos</TH>
                <TH>Status</TH>
                <TH>Time</TH>
              </TR>
            </THead>
            <TBody>
              {state.inspectionLogs.slice(0, 10).map((l) => (
                <TR key={l.id}>
                  <TD>
                    <div className="font-medium">{l.pondName}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{l.region}</div>
                  </TD>
                  <TD>{l.inspectorName}</TD>
                  <TD>{l.geoVerified ? <Badge severity="safe">Verified</Badge> : <Badge severity="watch">Pending</Badge>}</TD>
                  <TD>{l.photos}</TD>
                  <TD className="text-xs font-semibold text-slate-700 dark:text-slate-200">{l.status.toUpperCase()}</TD>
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
