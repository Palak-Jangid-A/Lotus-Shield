const tones = {
  live: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30',
  sim: 'bg-cyan-400/15 text-cyan-300 ring-cyan-400/30',
  warn: 'bg-amber-400/15 text-amber-200 ring-amber-400/30',
  danger: 'bg-rose-400/15 text-rose-200 ring-rose-400/30',
}

export function StatusPill({ tone = 'sim', children, pulse = true }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] ring-1 ${
        tones[tone] || tones.sim
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${pulse ? 'animate-pulse' : ''}`} />
      {children}
    </span>
  )
}
