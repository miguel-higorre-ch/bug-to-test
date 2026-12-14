import { ArrowRightIcon } from './icons'

type Props = {
  isLoading: boolean
}

export function GenerateTestButton({ isLoading }: Props) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      aria-describedby="generate-hint"
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoading ? (
        <>
          <span className="loading-spinner" aria-hidden="true" />
          Generating test...
        </>
      ) : (
        <>
          Generate executable test
          <ArrowRightIcon className="h-4 w-4" />
        </>
      )}
    </button>
  )
}
