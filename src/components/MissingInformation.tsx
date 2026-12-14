import { CheckCircleIcon, PlusIcon } from './icons'

type Props = {
  items: string[]
  onAddDetails: () => void
}

export function MissingInformation({ items, onAddDetails }: Props) {
  return (
    <section aria-labelledby="missing-info-heading" className="rounded-xl border border-line bg-white p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-ink">
        <CheckCircleIcon className={`h-4 w-4 ${items.length > 0 ? 'text-amber-600' : 'text-success'}`} />
        <h3 id="missing-info-heading">Missing information</h3>
      </div>

      {items.length > 0 ? (
        <>
          <ul className="mt-2 space-y-1.5 text-xs leading-5 text-slate-700">
            {items.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onAddDetails}
            className="mt-3 inline-flex items-center gap-1.5 rounded-md text-xs font-semibold text-brand-strong hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Add details and regenerate
          </button>
        </>
      ) : (
        <p className="mt-2 text-xs leading-5 text-slate-700">No missing information was reported.</p>
      )}

      <p className="mt-3 border-t border-line pt-2 text-[11px] leading-5 text-muted">
        The generator reports what it could not infer and does not invent URLs, credentials, or test data.
        Selectors in the script are suggestions; verify them before running.
      </p>
    </section>
  )
}
