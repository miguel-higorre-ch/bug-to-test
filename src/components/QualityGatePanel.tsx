import type { QualityGate } from '../types'
import { translateCheckName } from '../lib/result'
import { AlertTriangleIcon, CheckCircleIcon, ShieldCheckIcon, XCircleIcon } from './icons'

export function QualityGatePanel({ gate }: { gate: QualityGate }) {
  const percentage = gate.total > 0 ? Math.round((gate.passed / gate.total) * 100) : 0
  const allPassed = gate.total > 0 && gate.passed === gate.total

  return (
    <section aria-labelledby="quality-gate-heading" className="rounded-xl border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <ShieldCheckIcon className={`h-4 w-4 ${allPassed ? 'text-success' : 'text-amber-600'}`} />
          <h3 id="quality-gate-heading">Quality Gate</h3>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${allPassed ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
          {gate.passed}/{gate.total}
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${allPassed ? 'bg-success' : 'bg-amber-500'}`} style={{ width: `${percentage}%` }} />
      </div>
      <p className="mt-1.5 text-[11px] text-muted">
        {gate.passed} of {gate.total} blocking checks passed
      </p>

      <ul className="mt-3 space-y-2">
        {gate.checks.map((check, index) => {
          const isWarning = index >= gate.total
          const displayName = translateCheckName(check.name)
          const hasWarningLabel = /\((?:warning|aviso)\)/i.test(displayName)
          const Icon = check.ok ? CheckCircleIcon : isWarning ? AlertTriangleIcon : XCircleIcon
          const color = check.ok ? 'text-success' : isWarning ? 'text-amber-600' : 'text-danger'

          return (
            <li key={`${index}-${check.name}`} className="flex items-start gap-2 text-xs leading-5">
              <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${color}`} />
              <span className={check.ok ? 'text-slate-700' : 'font-medium text-slate-900'}>
                {displayName}
                {isWarning && !hasWarningLabel && <span className="ml-1 text-muted">(warning)</span>}
              </span>
            </li>
          )
        })}
      </ul>

      <p className="mt-3 border-t border-line pt-2 text-[11px] leading-5 text-muted">
        Blocking checks are deterministic and run without the LLM. The await check is a warning and does not
        affect the score.
      </p>
    </section>
  )
}
