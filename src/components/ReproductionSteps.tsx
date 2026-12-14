import type { BugResult } from '../types'

export function ReproductionSteps({ steps }: { steps: BugResult['steps'] }) {
  return (
    <section aria-labelledby="reproduction-heading">
      <h3 id="reproduction-heading" className="text-lg font-semibold text-ink">Reproduction steps</h3>
      {steps.length > 0 ? (
        <ol className="mt-4 space-y-3">
          {steps.map((step, index) => (
            <li key={`${index}-${step}`} className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand-strong">
                {index + 1}
              </span>
              <p className="pt-0.5 text-sm leading-6 text-slate-700">{step}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-muted">No reproduction steps were returned. Add more detail and regenerate.</p>
      )}
    </section>
  )
}
