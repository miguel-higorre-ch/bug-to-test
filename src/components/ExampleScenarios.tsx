import type { ExampleScenario } from '../types'
import { ArrowRightIcon } from './icons'

type Props = {
  examples: ExampleScenario[]
  onSelect: (example: ExampleScenario) => void
}

export function ExampleScenarios({ examples, onSelect }: Props) {
  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">Example scenarios</h3>
        <p className="text-xs text-muted">Selecting one fills the form. It does not generate a test.</p>
      </div>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
        {examples.map((example) => (
          <button
            key={example.id}
            type="button"
            onClick={() => onSelect(example)}
            className="group flex h-full flex-col rounded-xl border border-line bg-white p-3.5 text-left transition hover:border-brand/40 hover:bg-brand-soft/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <span className="inline-flex w-fit rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
              {example.category}
            </span>
            <span className="mt-2 text-sm font-semibold text-ink">{example.title}</span>
            <span className="mt-1 text-xs leading-5 text-muted">{example.description}</span>
            <span className="mt-auto flex items-center gap-1 pt-3 text-xs font-semibold text-brand-strong">
              Use this example
              <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
