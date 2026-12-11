export function SimBadge({ className = '', label = 'Simulated' }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-cyan-400/20 bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-cyan-300 ${className}`}
    >
      {label}
    </span>
  )
}
