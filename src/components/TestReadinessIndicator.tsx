import type { Readiness, ReadinessStatus } from '../types'
import { AlertTriangleIcon, CheckCircleIcon, FileTextIcon } from './icons'

const STYLES: Record<ReadinessStatus, {
  wrapper: string
  heading: string
  icon: string
  Icon: typeof CheckCircleIcon
}> = {
  ready: {
    wrapper: 'border-emerald-200 bg-emerald-50/60',
    heading: 'text-emerald-900',
    icon: 'text-success',
    Icon: CheckCircleIcon,
  },
  'needs-configuration': {
    wrapper: 'border-amber-200 bg-amber-50/60',
    heading: 'text-amber-900',
    icon: 'text-amber-600',
    Icon: AlertTriangleIcon,
  },
  draft: {
    wrapper: 'border-rose-200 bg-rose-50/60',
    heading: 'text-rose-900',
    icon: 'text-danger',
    Icon: FileTextIcon,
  },
}

export function TestReadinessIndicator({ readiness }: { readiness: Readiness }) {
  const styles = STYLES[readiness.status]
  const Icon = styles.Icon

  return (
    <section aria-labelledby="readiness-heading" className={`rounded-xl border p-4 ${styles.wrapper}`}>
      <div className={`flex items-center gap-2 text-sm font-semibold ${styles.heading}`}>
        <Icon className={`h-4 w-4 ${styles.icon}`} />
        <h3 id="readiness-heading">Test readiness</h3>
      </div>
      <p className={`mt-1 text-base font-semibold ${styles.heading}`}>{readiness.label}</p>
      <ul className="mt-2 space-y-1.5 text-xs leading-5 text-slate-700">
        {readiness.reasons.map((reason) => (
          <li key={reason} className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
            <span>{reason}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-black/5 pt-2 text-[11px] leading-5 text-muted">
        This status describes the generated artifact, not an execution result. The script has not been run.
      </p>
    </section>
  )
}
