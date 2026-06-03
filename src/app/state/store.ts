import React, { createContext } from 'react'
import type { Severity } from '../lib/format'
import {
  demoAlerts,
  demoInspectionLogs,
  demoInspectors,
  demoPonds,
  demoReadings,
  type Alert,
  type InspectionLog,
  type Inspector,
  type ParameterKey,
  type ParameterReading,
  type Pond,
  type UserRole,
} from '../data/demo'

export type ParameterThreshold = {
  min: number
  max: number
  warnBandPct: number
}

export type AppState = {
  role: UserRole
  theme: 'light' | 'dark'
  ponds: Pond[]
  readings: ParameterReading[]
  alerts: Alert[]
  inspectors: Inspector[]
  inspectionLogs: InspectionLog[]
  thresholds: Record<ParameterKey, ParameterThreshold>
}

export type Action =
  | { type: 'setRole'; role: UserRole }
  | { type: 'setTheme'; theme: 'light' | 'dark' }
  | { type: 'toggleTheme' }
  | { type: 'setThreshold'; key: ParameterKey; threshold: ParameterThreshold }
  | { type: 'tick' }
  | { type: 'addInspectionLog'; log: InspectionLog }

export const defaultThresholds: Record<ParameterKey, ParameterThreshold> = {
  pH: { min: 7.0, max: 8.5, warnBandPct: 0.12 },
  alkalinity: { min: 80, max: 160, warnBandPct: 0.1 },
  hardness: { min: 120, max: 240, warnBandPct: 0.1 },
  tds: { min: 400, max: 1200, warnBandPct: 0.1 },
  ammonia: { min: 0, max: 0.5, warnBandPct: 0.2 },
  nitrite: { min: 0, max: 0.3, warnBandPct: 0.2 },
  nitrate: { min: 0, max: 40, warnBandPct: 0.15 },
  dissolvedOxygen: { min: 4.5, max: 9, warnBandPct: 0.12 },
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

export function computeSeverity(value: number, min: number, max: number, warnBandPct: number): Severity {
  if (value < min || value > max) return 'critical'
  const span = Math.max(1e-9, max - min)
  const lowerWarn = min + span * warnBandPct
  const upperWarn = max - span * warnBandPct
  if (value <= lowerWarn || value >= upperWarn) return 'watch'
  return 'safe'
}

export function loadTheme(): 'light' | 'dark' {
  const stored = localStorage.getItem('ssff_theme')
  if (stored === 'dark' || stored === 'light') return stored
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light'
}

export function loadThresholds(): Record<ParameterKey, ParameterThreshold> {
  try {
    const raw = localStorage.getItem('ssff_thresholds')
    if (!raw) return defaultThresholds
    const parsed = JSON.parse(raw) as Partial<Record<ParameterKey, ParameterThreshold>>
    return { ...defaultThresholds, ...parsed }
  } catch {
    return defaultThresholds
  }
}

export function createInitialState(): AppState {
  const theme = loadTheme()
  const thresholds = loadThresholds()
  return {
    role: 'admin',
    theme,
    ponds: demoPonds,
    readings: demoReadings.map((r) => ({
      ...r,
      min: thresholds[r.key].min,
      max: thresholds[r.key].max,
      severity: computeSeverity(r.value, thresholds[r.key].min, thresholds[r.key].max, thresholds[r.key].warnBandPct),
    })),
    alerts: demoAlerts,
    inspectors: demoInspectors,
    inspectionLogs: demoInspectionLogs,
    thresholds,
  }
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'setRole':
      return { ...state, role: action.role }
    case 'setTheme':
      return { ...state, theme: action.theme }
    case 'toggleTheme':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' }
    case 'setThreshold': {
      const next = { ...state.thresholds, [action.key]: action.threshold }
      return { ...state, thresholds: next }
    }
    case 'addInspectionLog':
      return { ...state, inspectionLogs: [action.log, ...state.inspectionLogs] }
    case 'tick': {
      const now = new Date().toISOString()
      const nextReadings = state.readings.map((r) => {
        const threshold = state.thresholds[r.key]
        const noiseBase = r.key === 'ammonia' || r.key === 'nitrite' ? 0.03 : r.key === 'pH' ? 0.05 : 6
        const direction = Math.random() > 0.55 ? 1 : -1
        const nextValue = clamp(
          r.value + direction * noiseBase * Math.random(),
          r.min - 0.8 * (r.max - r.min),
          r.max + 0.8 * (r.max - r.min),
        )
        const sev = computeSeverity(nextValue, threshold.min, threshold.max, threshold.warnBandPct)
        const nextTrend = [...r.trend.slice(-19), nextValue]
        return { ...r, value: nextValue, severity: sev, updatedAt: now, min: threshold.min, max: threshold.max, trend: nextTrend }
      })

      const breached = nextReadings.filter((r) => r.severity === 'critical' || r.severity === 'watch')
      const nextAlerts: Alert[] = [
        ...breached.slice(0, 6).map((r, idx) => ({
          id: `AL-LIVE-${idx + 1}`,
          pondId: 'P-003',
          pondName: 'Pond B1',
          region: 'Central Cluster',
          parameter: r.label,
          valueText: `${r.value.toFixed(r.key === 'pH' ? 2 : 2)}${r.unit ? ` ${r.unit}` : ''}`,
          severity: r.severity,
          at: now,
        })),
        ...state.alerts.filter((a) => a.id.startsWith('AL-100')),
      ].slice(0, 10)

      const pondCritical = nextAlerts.some((a) => a.severity === 'critical')
      const nextStatus: Severity = pondCritical ? 'critical' : 'watch'
      const nextPonds = state.ponds.map((p) => (p.id === 'P-003' ? { ...p, status: nextStatus } : p))

      return { ...state, readings: nextReadings, alerts: nextAlerts, ponds: nextPonds }
    }
  }
}

export const AppStoreContext = createContext<{
  state: AppState
  dispatch: React.Dispatch<Action>
} | null>(null)

