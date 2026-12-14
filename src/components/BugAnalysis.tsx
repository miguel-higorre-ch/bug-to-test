import type { BugResult, TestMode } from '../types'
import { formatEnvironmentValue, modeLabel, modeTech } from '../lib/result'
import { SeverityBadge } from './Badges'

export function BugAnalysis({ result, mode }: { result: BugResult; mode: TestMode }) {
  const items = [
    { label: 'Severity', value: <SeverityBadge severity={result.severity} />, fullWidth: false },
    { label: 'Testing type', value: <span className="text-sm font-medium text-ink">{modeLabel(mode)} · {modeTech(mode)}</span>, fullWidth: false },
    { label: 'Application URL', value: <span className="break-all text-sm text-ink">{formatEnvironmentValue(result.environment.url)}</span>, fullWidth: true },
    { label: 'Browser', value: <span className="text-sm text-ink">{formatEnvironmentValue(result.environment.browser)}</span>, fullWidth: false },
    { label: 'Operating system', value: <span className="text-sm text-ink">{formatEnvironmentValue(result.environment.os)}</span>, fullWidth: false },
  ]

  return (
    <section aria-labelledby="bug-analysis-heading">
      <h3 id="bug-analysis-heading" className="text-lg font-semibold text-ink">Bug analysis</h3>
      <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className={`border-t border-line pt-3 ${item.fullWidth ? 'sm:col-span-2' : ''}`}>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{item.label}</dt>
            <dd className="mt-1">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
