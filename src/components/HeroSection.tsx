export function HeroSection() {
  return (
    <section className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-14">
      <p className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand-soft/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-strong">
        <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
        Bug-to-Test
      </p>
      <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl sm:leading-[1.08]">
        From bug report to executable test.
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
        Describe the issue. Get reproducible steps, expected behavior, and an automated test script.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Capabilities">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
          Playwright
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
          REST API
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
          AI-powered analysis
        </span>
      </div>
      <p className="mt-4 flex items-center gap-2 text-sm text-muted">
        <span className="font-semibold text-success" aria-hidden="true">✓</span>
        Start with natural language. No source code, existing tests, or API docs required.
      </p>
    </section>
  )
}
