import { GlassCard } from './GlassCard'

export function ComingSoon({ moduleName, notes }) {
  return (
    <GlassCard className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />
      <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-emerald-300">Phase 2 module</p>
      <h2 className="mt-3 text-xl text-white">{moduleName} is scaffolded</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">{notes}</p>
      <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div className="h-full w-1/4 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
      </div>
    </GlassCard>
  )
}
