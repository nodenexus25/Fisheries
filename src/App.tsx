import { Suspense, lazy, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './app/shell/AppShell'

const DashboardPage = lazy(() => import('./app/pages/DashboardPage'))
const LiveMonitoringPage = lazy(() => import('./app/pages/LiveMonitoringPage'))
const MapPage = lazy(() => import('./app/pages/MapPage'))
const InspectionsPage = lazy(() => import('./app/pages/InspectionsPage'))
const InspectorsPage = lazy(() => import('./app/pages/InspectorsPage'))
const AnalyticsPage = lazy(() => import('./app/pages/AnalyticsPage'))
const HealthPage = lazy(() => import('./app/pages/HealthPage'))
const ReportsPage = lazy(() => import('./app/pages/ReportsPage'))
const SettingsPage = lazy(() => import('./app/pages/SettingsPage'))

function Page({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="surface p-5">
          <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-3 w-80 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="h-24 animate-pulse rounded-2xl bg-slate-100 ring-1 ring-inset ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-800" />
            <div className="h-24 animate-pulse rounded-2xl bg-slate-100 ring-1 ring-inset ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-800" />
            <div className="h-24 animate-pulse rounded-2xl bg-slate-100 ring-1 ring-inset ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-800" />
          </div>
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Page><DashboardPage /></Page>} />
        <Route path="/monitoring" element={<Page><LiveMonitoringPage /></Page>} />
        <Route path="/map" element={<Page><MapPage /></Page>} />
        <Route path="/inspections" element={<Page><InspectionsPage /></Page>} />
        <Route path="/inspectors" element={<Page><InspectorsPage /></Page>} />
        <Route path="/analytics" element={<Page><AnalyticsPage /></Page>} />
        <Route path="/health" element={<Page><HealthPage /></Page>} />
        <Route path="/reports" element={<Page><ReportsPage /></Page>} />
        <Route path="/settings" element={<Page><SettingsPage /></Page>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  )
}

export default App
