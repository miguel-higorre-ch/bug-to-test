import type { ReadinessStatus, Severity, TestMode } from '../types'
import { modeLabel, SEVERITY_CLASSES, SEVERITY_DOT_CLASSES } from '../lib/result'
import { MonitorIcon, NetworkIcon } from './icons'

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${SEVERITY_CLASSES[severity]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${SEVERITY_DOT_CLASSES[severity]}`} aria-hidden="true" />
      {severity}
    </span>
  )
}

export function ModeBadge({ mode }: { mode: TestMode }) {
  const Icon = mode === 'ui' ? MonitorIcon : NetworkIcon

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
      <Icon className="h-3.5 w-3.5" />
      {modeLabel(mode)}
    </span>
  )
}

const READINESS_PILL_CLASSES: Record<ReadinessStatus, string> = {
  ready: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  'needs-configuration': 'border-amber-200 bg-amber-50 text-amber-800',
  draft: 'border-rose-200 bg-rose-50 text-rose-800',
}

const READINESS_DOT_CLASSES: Record<ReadinessStatus, string> = {
  ready: 'bg-emerald-600',
  'needs-configuration': 'bg-amber-500',
  draft: 'bg-rose-600',
}

export function ReadinessPill({ status, label }: { status: ReadinessStatus; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${READINESS_PILL_CLASSES[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${READINESS_DOT_CLASSES[status]}`} aria-hidden="true" />
      {label}
    </span>
  )
}
