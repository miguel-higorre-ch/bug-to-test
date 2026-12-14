type Props = {
  step: string
  title: string
  description: string
}

export function SectionIntro({ step, title, description }: Props) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">{step}</p>
      <h2 className="mt-1 text-lg font-semibold tracking-[-0.01em] text-ink">{title}</h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{description}</p>
    </div>
  )
}
