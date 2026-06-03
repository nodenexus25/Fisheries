import * as React from 'react'
import { cn } from '../lib/cn'
import { severityMeta, type Severity } from '../lib/format'

export default function Badge({
  severity,
  className,
  children,
}: {
  severity: Severity
  className?: string
  children?: React.ReactNode
}) {
  const meta = severityMeta(severity)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium ring-1 ring-inset',
        meta.className,
        className,
      )}
    >
      {children ?? meta.label}
    </span>
  )
}

