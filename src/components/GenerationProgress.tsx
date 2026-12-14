const stages = [
  'Understanding the bug description',
  'Extracting expected and actual behavior',
  'Building reproduction steps',
  'Generating the automation script',
  'Validating test structure',
]

export function GenerationProgress() {
  return (
    <div role="status" aria-live="polite" className="mt-5 rounded-xl border border-brand/20 bg-brand-soft/40 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-brand-strong">
        <span className="loading-spinner loading-spinner-brand" aria-hidden="true" />
        Generating report and test...
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
        <div className="indeterminate-bar h-full w-1/3 rounded-full bg-brand motion-reduce:animate-none" />
      </div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2">
        {stages.map((stage, index) => (
          <li key={stage} className="flex items-center gap-2 text-xs text-slate-600">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[10px] font-semibold text-brand-strong">
              {index + 1}
            </span>
            {stage}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs leading-5 text-muted">
        The service returns the complete result in one response, so these stages are indicative rather than
        streamed progress.
      </p>
    </div>
  )
}
