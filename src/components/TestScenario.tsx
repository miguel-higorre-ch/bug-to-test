import type { BugResult } from '../types'
import { buildPreconditions, extractAssertions } from '../lib/result'

export function TestScenario({ result }: { result: BugResult }) {
  const preconditions = buildPreconditions(result)
  const assertions = extractAssertions(result.playwright_test)

  return (
    <section aria-labelledby="scenario-heading">
      <h3 id="scenario-heading" className="text-lg font-semibold text-ink">Test scenario</h3>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">Scenario name</dt>
          <dd className="mt-1 text-sm leading-6 text-slate-700">{result.title}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">Expected outcome</dt>
          <dd className="mt-1 text-sm leading-6 text-slate-700">{result.expected}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">Preconditions</dt>
          <dd className="mt-1 text-sm leading-6 text-slate-700">
            {preconditions.length > 0 ? (
              <ul className="space-y-1">
                {preconditions.map((precondition) => <li key={precondition}>{precondition}</li>)}
              </ul>
            ) : 'No environment preconditions were provided.'}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">Test data</dt>
          <dd className="mt-1 text-sm leading-6 text-slate-700">
            No explicit test data was provided. Review the values in the generated script before running it.
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Assertions</h4>
        {assertions.length > 0 ? (
          <ul className="mt-2 space-y-1.5">
            {assertions.map((assertion, index) => (
              <li key={`${index}-${assertion}`} className="overflow-x-auto rounded-md bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700">
                {assertion}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted">No explicit assertions were found in the generated script.</p>
        )}
      </div>
      <p className="mt-3 text-xs leading-5 text-muted">
        Actions follow the reproduction steps above. Values in the script are generated suggestions, not verified
        application data.
      </p>
    </section>
  )
}
