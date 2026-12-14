import type { InputMethod } from '../types'

type Props = {
  method: InputMethod
  value: string
  totalLength: number
  onChange: (value: string) => void
}

const copy = {
  description: {
    label: 'Describe the bug',
    placeholder: 'Describe what happened, what you expected to happen, and any relevant details...',
    hint: "Use natural language. You don't need to provide source code or existing tests.",
  },
  ticket: {
    label: 'Paste the ticket or bug report',
    placeholder: 'Paste the issue or bug report text here. Include comments only if they add technical detail.',
    hint: "We'll extract the relevant details automatically. Review the description before generating.",
  },
}

export function BugDescriptionForm({ method, value, totalLength, onChange }: Props) {
  const text = copy[method]
  const overLimit = totalLength > 4000
  const showsRequestLength = totalLength !== value.length

  return (
    <div className="mt-4">
      <label htmlFor="bug-input" className="block text-sm font-semibold text-ink">
        {text.label}
      </label>
      <textarea
        id="bug-input"
        maxLength={4000}
        rows={7}
        aria-describedby="bug-input-hint bug-input-count"
        className="mt-2 w-full resize-y rounded-lg border border-line bg-white px-3.5 py-3 text-sm leading-6 text-ink shadow-sm outline-none transition placeholder:text-slate-500 focus:border-brand focus:ring-2 focus:ring-brand/15"
        placeholder={text.placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="mt-2 flex flex-wrap items-start justify-between gap-2 text-xs text-muted">
        <span id="bug-input-hint" className="max-w-xl leading-5">{text.hint}</span>
        <span id="bug-input-count" className={`font-medium tabular-nums ${overLimit ? 'text-rose-700' : ''}`}>
          {value.length.toLocaleString('en-US')} / 4,000
        </span>
      </div>
      {showsRequestLength && (
        <p className={`mt-1 text-xs ${overLimit ? 'font-semibold text-rose-700' : 'text-muted'}`}>
          Request length: {totalLength.toLocaleString('en-US')} / 4,000 characters.
          {overLimit && ' Shorten the description or context before generating.'}
        </p>
      )}
    </div>
  )
}
