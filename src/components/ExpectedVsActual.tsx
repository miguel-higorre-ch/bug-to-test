import type { BugResult } from '../types'
import { AlertCircleIcon, CheckCircleIcon } from './icons'

export function ExpectedVsActual({ result }: { result: BugResult }) {
  return (
    <section aria-labelledby="behavior-heading">
      <h3 id="behavior-heading" className="text-lg font-semibold text-ink">Expected vs actual behavior</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
            <CheckCircleIcon className="h-4 w-4 text-success" />
            Expected behavior
          </div>
          <p className="mt-2 text-sm leading-6 text-emerald-950">{result.expected}</p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-rose-900">
            <AlertCircleIcon className="h-4 w-4 text-danger" />
            Actual behavior
          </div>
          <p className="mt-2 text-sm leading-6 text-rose-950">{result.actual}</p>
        </div>
      </div>
    </section>
  )
}
