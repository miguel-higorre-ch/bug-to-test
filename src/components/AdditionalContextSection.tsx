import type { AdditionalContext } from '../types'
import { ChevronDownIcon } from './icons'

type Props = {
  open: boolean
  context: AdditionalContext
  urlError: string
  onToggle: () => void
  onChange: (field: keyof AdditionalContext, value: string) => void
}

const inputClass = 'mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm outline-none transition placeholder:text-slate-500 focus:border-brand focus:ring-2 focus:ring-brand/15'

export function AdditionalContextSection({ open, context, urlError, onToggle, onChange }: Props) {
  return (
    <section className="mt-6 border-t border-line pt-5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="additional-context"
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span>
          <span className="block text-sm font-semibold text-ink">
            Additional context <span className="font-normal text-muted">(optional)</span>
          </span>
          <span className="mt-1 block text-xs leading-5 text-muted">
            A URL, environment, or error message helps target the generated test to your real setup.
          </span>
        </span>
        <ChevronDownIcon className={`mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div id="additional-context" className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <p className="text-xs leading-5 text-muted">
              These fields are optional. They are added to the bug description so the generator can use real
              details instead of guessing.
            </p>
          </div>

          <div>
            <label htmlFor="context-url" className="block text-xs font-semibold text-ink">Application URL</label>
            <input
              id="context-url"
              type="url"
              inputMode="url"
              placeholder="https://app.example.com"
              value={context.appUrl}
              maxLength={500}
              aria-invalid={Boolean(urlError)}
              aria-describedby={urlError ? 'context-url-error' : 'context-url-hint'}
              onChange={(event) => onChange('appUrl', event.target.value)}
              className={`${inputClass} ${urlError ? 'border-danger focus:border-danger focus:ring-danger/15' : ''}`}
            />
            {urlError ? (
              <p id="context-url-error" role="alert" className="mt-1 text-xs font-medium text-rose-700">{urlError}</p>
            ) : (
              <p id="context-url-hint" className="mt-1 text-xs text-muted">Where the bug can be reproduced.</p>
            )}
          </div>

          <div>
            <label htmlFor="context-environment" className="block text-xs font-semibold text-ink">Environment</label>
            <input
              id="context-environment"
              placeholder="Staging, production, local..."
              value={context.environment}
              maxLength={120}
              onChange={(event) => onChange('environment', event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="context-device" className="block text-xs font-semibold text-ink">Browser or device</label>
            <input
              id="context-device"
              placeholder="Chrome 131 on macOS, iPhone 15, Android..."
              value={context.device}
              maxLength={120}
              onChange={(event) => onChange('device', event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="context-error" className="block text-xs font-semibold text-ink">Error message</label>
            <textarea
              id="context-error"
              rows={3}
              placeholder="Paste the error message or console output."
              value={context.errorMessage}
              maxLength={600}
              onChange={(event) => onChange('errorMessage', event.target.value)}
              className={`${inputClass} resize-y`}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="context-notes" className="block text-xs font-semibold text-ink">Technical details</label>
            <textarea
              id="context-notes"
              rows={3}
              placeholder="Relevant details about the setup, test data, or conditions."
              value={context.notes}
              maxLength={1000}
              onChange={(event) => onChange('notes', event.target.value)}
              className={`${inputClass} resize-y`}
            />
          </div>
        </div>
      )}
    </section>
  )
}
