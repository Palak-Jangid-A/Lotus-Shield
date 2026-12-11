import { StatusPill } from './StatusPill'

export function PageHeader({ kicker, title, description, pills = [], actions = null }) {
  return (
    <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
            {kicker}
          </span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{description}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {pills.map((pill) => (
          <StatusPill key={pill.label} tone={pill.tone}>
            {pill.label}
          </StatusPill>
        ))}
        {actions}
      </div>
    </header>
  )
}
