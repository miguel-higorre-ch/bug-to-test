import type { BugResult, TestMode } from '../types'
import { getReadiness } from '../lib/result'
import { BugAnalysis } from './BugAnalysis'
import { ExpectedVsActual } from './ExpectedVsActual'
import { GeneratedCodeViewer } from './GeneratedCodeViewer'
import { MissingInformation } from './MissingInformation'
import { QualityGatePanel } from './QualityGatePanel'
import { ReproductionSteps } from './ReproductionSteps'
import { TestReadinessIndicator } from './TestReadinessIndicator'
import { TestScenario } from './TestScenario'
import { ModeBadge, ReadinessPill } from './Badges'
import { DownloadIcon, PencilIcon } from './icons'

type Props = {
  result: BugResult
  mode: TestMode
  onEdit: () => void
  onCopyScript: () => void
  onDownloadScript: () => void
  onDownloadZip: () => void
  onAddDetails: () => void
}

export function ResultView({
  result,
  mode,
  onEdit,
  onCopyScript,
  onDownloadScript,
  onDownloadZip,
  onAddDetails,
}: Props) {
  const readiness = getReadiness(result)

  return (
    <section
      id="result"
      aria-labelledby="result-title"
      className="mx-auto mt-10 max-w-6xl scroll-mt-6 px-4 sm:px-6"
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="border-b border-line px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">Generated result</p>
              <h2
                id="result-title"
                tabIndex={-1}
                className="mt-1.5 rounded text-2xl font-semibold tracking-[-0.02em] text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                {result.title}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <ModeBadge mode={mode} />
                <ReadinessPill status={readiness.status} label={readiness.label} />
              </div>
              <p className="mt-2 text-sm text-muted">Review the report and script before running it.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 py-2 text-sm font-semibold text-ink transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <PencilIcon className="h-4 w-4" />
                Edit details
              </button>
              <button
                type="button"
                onClick={onDownloadZip}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <DownloadIcon className="h-4 w-4" />
                Download .zip
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-8 px-5 py-6 sm:px-7 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-10">
          <div className="min-w-0 space-y-8">
            <BugAnalysis result={result} mode={mode} />
            <ExpectedVsActual result={result} />
            <ReproductionSteps steps={result.steps} />
            <TestScenario result={result} />
            <GeneratedCodeViewer
              code={result.playwright_test}
              mode={mode}
              onCopy={onCopyScript}
              onDownload={onDownloadScript}
            />
          </div>

          <aside className="space-y-4" aria-label="Result checks">
            <TestReadinessIndicator readiness={readiness} />
            <MissingInformation items={result.missing_info} onAddDetails={onAddDetails} />
            <QualityGatePanel gate={result.quality_gate} />
          </aside>
        </div>
      </div>
    </section>
  )
}
