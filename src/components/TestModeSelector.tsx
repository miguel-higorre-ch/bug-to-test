import type { TestMode } from '../types'
import { CheckCircleIcon, MonitorIcon, NetworkIcon } from './icons'

type Props = {
  mode: TestMode
  onChange: (mode: TestMode) => void
}

const options = [
  {
    id: 'ui' as const,
    title: 'Web UI testing',
    description: 'Generate browser-based reproduction steps and Playwright tests.',
    tech: 'Playwright',
    Icon: MonitorIcon,
  },
  {
    id: 'api' as const,
    title: 'API testing',
    description: 'Generate API validation scenarios and REST automation scripts.',
    tech: 'REST / Playwright API',
    Icon: NetworkIcon,
  },
]

export function TestModeSelector({ mode, onChange }: Props) {
  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2" role="group" aria-label="Test type">
      {options.map((option) => {
        const selected = mode === option.id
        const Icon = option.Icon

        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`group flex min-h-[7.5rem] items-start gap-3.5 rounded-xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              selected
                ? 'border-brand bg-brand-soft/60 shadow-[inset_0_0_0_1px_var(--color-brand)]'
                : 'border-line bg-white hover:border-brand/40 hover:bg-slate-50'
            }`}
          >
            <span
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${
                selected ? 'bg-brand text-white' : 'bg-brand-soft text-brand-strong'
              }`}
            >
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-start justify-between gap-2">
                <span className="font-semibold text-ink">{option.title}</span>
                {selected && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-brand-strong">
                    <CheckCircleIcon className="h-3.5 w-3.5" />
                    Selected
                  </span>
                )}
              </span>
              <span className="mt-1 block text-sm leading-5 text-muted">{option.description}</span>
              <span
                className={`mt-3 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  selected ? 'bg-brand/10 text-brand-strong' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {option.tech}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
