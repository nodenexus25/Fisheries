import type { Severity } from '../lib/format'

export type UserRole = 'admin' | 'inspector'

export type Pond = {
  id: string
  name: string
  region: string
  lat: number
  lng: number
  status: Severity
  fishStockCount: number
  avgWaterQualityScore: number
}

export type ParameterKey =
  | 'pH'
  | 'alkalinity'
  | 'hardness'
  | 'tds'
  | 'ammonia'
  | 'nitrite'
  | 'nitrate'
  | 'dissolvedOxygen'

export type ParameterReading = {
  key: ParameterKey
  label: string
  unit: string
  value: number
  min: number
  max: number
  severity: Severity
  updatedAt: string
  trend: number[]
}

export type Alert = {
  id: string
  pondId: string
  pondName: string
  region: string
  parameter: string
  valueText: string
  severity: Severity
  at: string
}

export type Inspector = {
  id: string
  name: string
  role: UserRole
  phone: string
  region: string
  status: 'active' | 'inactive'
  todayCheckIn?: string
  todayCheckOut?: string
  visitsToday: number
  lastSeenAt: string
}

export type InspectionStatus = 'draft' | 'submitted' | 'reviewed'

export type InspectionLog = {
  id: string
  pondId: string
  pondName: string
  region: string
  inspectorId: string
  inspectorName: string
  status: InspectionStatus
  geoVerified: boolean
  photos: number
  submittedAt: string
}

export type ABWPoint = { date: string; abw: number }

export const demoPonds: Pond[] = [
  { id: 'P-001', name: 'Pond A1', region: 'North Cluster', lat: 18.5082, lng: 74.3021, status: 'watch', fishStockCount: 245000, avgWaterQualityScore: 82 },
  { id: 'P-002', name: 'Pond A2', region: 'North Cluster', lat: 18.5096, lng: 74.304, status: 'safe', fishStockCount: 210000, avgWaterQualityScore: 88 },
  { id: 'P-003', name: 'Pond B1', region: 'Central Cluster', lat: 18.5027, lng: 74.2952, status: 'critical', fishStockCount: 198000, avgWaterQualityScore: 71 },
  { id: 'P-004', name: 'Pond C1', region: 'South Cluster', lat: 18.4974, lng: 74.3092, status: 'safe', fishStockCount: 230000, avgWaterQualityScore: 90 },
]

export const demoReadings: ParameterReading[] = [
  { key: 'pH', label: 'pH', unit: '', value: 7.8, min: 7.0, max: 8.5, severity: 'safe', updatedAt: new Date().toISOString(), trend: [7.4, 7.5, 7.6, 7.7, 7.8] },
  { key: 'alkalinity', label: 'Alkalinity', unit: 'mg/L', value: 135, min: 80, max: 160, severity: 'safe', updatedAt: new Date().toISOString(), trend: [128, 130, 132, 133, 135] },
  { key: 'hardness', label: 'Hardness', unit: 'mg/L', value: 220, min: 120, max: 240, severity: 'watch', updatedAt: new Date().toISOString(), trend: [200, 205, 210, 215, 220] },
  { key: 'tds', label: 'TDS', unit: 'ppm', value: 980, min: 400, max: 1200, severity: 'safe', updatedAt: new Date().toISOString(), trend: [940, 950, 960, 970, 980] },
  { key: 'ammonia', label: 'Ammonia', unit: 'mg/L', value: 0.9, min: 0, max: 0.5, severity: 'critical', updatedAt: new Date().toISOString(), trend: [0.2, 0.3, 0.4, 0.6, 0.9] },
  { key: 'nitrite', label: 'Nitrite', unit: 'mg/L', value: 0.35, min: 0, max: 0.3, severity: 'watch', updatedAt: new Date().toISOString(), trend: [0.18, 0.22, 0.25, 0.3, 0.35] },
  { key: 'nitrate', label: 'Nitrate', unit: 'mg/L', value: 18, min: 0, max: 40, severity: 'safe', updatedAt: new Date().toISOString(), trend: [16, 16.5, 17, 17.5, 18] },
  { key: 'dissolvedOxygen', label: 'Dissolved Oxygen', unit: 'mg/L', value: 3.2, min: 4.5, max: 9, severity: 'critical', updatedAt: new Date().toISOString(), trend: [5.4, 5.0, 4.4, 3.9, 3.2] },
]

export const demoAlerts: Alert[] = [
  { id: 'AL-1001', pondId: 'P-003', pondName: 'Pond B1', region: 'Central Cluster', parameter: 'Ammonia', valueText: '0.9 mg/L', severity: 'critical', at: new Date(Date.now() - 18 * 60_000).toISOString() },
  { id: 'AL-1002', pondId: 'P-003', pondName: 'Pond B1', region: 'Central Cluster', parameter: 'Dissolved Oxygen', valueText: '3.2 mg/L', severity: 'critical', at: new Date(Date.now() - 25 * 60_000).toISOString() },
  { id: 'AL-1003', pondId: 'P-001', pondName: 'Pond A1', region: 'North Cluster', parameter: 'Hardness', valueText: '220 mg/L', severity: 'watch', at: new Date(Date.now() - 52 * 60_000).toISOString() },
]

export const demoInspectors: Inspector[] = [
  { id: 'I-001', name: 'Amit Patil', role: 'inspector', phone: '+91 98xxxxxx21', region: 'North Cluster', status: 'active', todayCheckIn: new Date(Date.now() - 3.2 * 60 * 60_000).toISOString(), visitsToday: 4, lastSeenAt: new Date(Date.now() - 8 * 60_000).toISOString() },
  { id: 'I-002', name: 'Sneha Jadhav', role: 'inspector', phone: '+91 97xxxxxx88', region: 'Central Cluster', status: 'active', todayCheckIn: new Date(Date.now() - 2.1 * 60 * 60_000).toISOString(), visitsToday: 3, lastSeenAt: new Date(Date.now() - 12 * 60_000).toISOString() },
  { id: 'I-003', name: 'Rahul Deshmukh', role: 'inspector', phone: '+91 99xxxxxx03', region: 'South Cluster', status: 'inactive', visitsToday: 0, lastSeenAt: new Date(Date.now() - 3.5 * 24 * 60 * 60_000).toISOString() },
]

export const demoInspectionLogs: InspectionLog[] = [
  { id: 'INSP-22019', pondId: 'P-001', pondName: 'Pond A1', region: 'North Cluster', inspectorId: 'I-001', inspectorName: 'Amit Patil', status: 'submitted', geoVerified: true, photos: 5, submittedAt: new Date(Date.now() - 2.2 * 60 * 60_000).toISOString() },
  { id: 'INSP-22020', pondId: 'P-003', pondName: 'Pond B1', region: 'Central Cluster', inspectorId: 'I-002', inspectorName: 'Sneha Jadhav', status: 'submitted', geoVerified: true, photos: 7, submittedAt: new Date(Date.now() - 1.4 * 60 * 60_000).toISOString() },
  { id: 'INSP-22021', pondId: 'P-004', pondName: 'Pond C1', region: 'South Cluster', inspectorId: 'I-001', inspectorName: 'Amit Patil', status: 'draft', geoVerified: false, photos: 0, submittedAt: new Date(Date.now() - 20 * 60_000).toISOString() },
]

export const demoABW: ABWPoint[] = [
  { date: '2026-04-15', abw: 58 },
  { date: '2026-04-22', abw: 71 },
  { date: '2026-04-29', abw: 86 },
  { date: '2026-05-06', abw: 101 },
  { date: '2026-05-13', abw: 116 },
]
