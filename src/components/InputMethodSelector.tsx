import type { InputMethod } from '../types'
import { FileTextIcon, TicketIcon } from './icons'

type Props = {
  method: InputMethod
  onChange: (method: InputMethod) => void
}

const options = [
  { id: 'description' as const, label: 'Bug description', Icon: FileTextIcon },
  { id: 'ticket' as const, label: 'Ticket or bug report', Icon: TicketIcon },
]

export function InputMethodSelector({ method, onChange }: Props) {
  return (
    <div className="grid gap-1 rounded-lg border border-line bg-slate-50 p-1 sm:inline-flex sm:w-auto" role="group" aria-label="Input method">
      {options.map((option) => {
        const selected = method === option.id
        const Icon = option.Icon

        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto sm:py-1.5 ${
              selected
                ? 'bg-white text-ink shadow-sm ring-1 ring-line'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
