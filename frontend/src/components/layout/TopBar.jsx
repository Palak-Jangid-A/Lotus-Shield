import { useSimulation } from '../../context/useSimulation'
import { StatusPill } from '../ui/StatusPill'

export function TopBar({ onOpenMobile }) {
  const { telemetry, backendConnected, liveStreaming, setLiveStreaming } = useSimulation()

  const statusTone =
    telemetry.systemStatus === 'Optimal'
      ? 'live'
      : telemetry.systemStatus === 'Cleaning'
        ? 'sim'
        : telemetry.systemStatus === 'Fault Watch' || telemetry.systemStatus === 'Degraded' || telemetry.systemStatus === 'Thermal Alert'
          ? 'danger'
          : 'warn'

  return (
    <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-cyan-400/15 bg-[#050c18]/85 px-4 py-3 backdrop-blur-xl md:px-5">
      {/* SolarGuard AI Logo & Brand Identity */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 transition hover:border-cyan-400/40 md:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          </svg>
        </button>
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-400 text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.35)]">
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 14h16l-2-7H6l-2 7Z" strokeLinejoin="round" />
              <path d="M12 7v7M8 10.5h8M9 17h6M12 14v3" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-wider text-white">SOLARGUARD AI</span>
              <span className="hidden rounded border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-emerald-300 sm:inline-block">
                v2.0 Control
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-400 md:block">
              Autonomous PV Monitoring · Self-Cleaning · Fault Intelligence
            </p>
          </div>
        </div>
      </div>

      {/* Indicators: Simulation Mode, System Status, Live Stream, API link */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setLiveStreaming((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition ${
            liveStreaming
              ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20'
              : 'border-slate-600/50 bg-slate-800/60 text-slate-300 hover:border-cyan-400/40'
          }`}
          title="Toggle live simulated telemetry updates"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${liveStreaming ? 'animate-ping bg-emerald-400' : 'bg-slate-400'}`} />
          {liveStreaming ? 'Live Stream ON' : 'Stream Paused'}
        </button>

        <StatusPill tone="sim">Simulation Mode · Software Only</StatusPill>

        <StatusPill tone={statusTone}>System: {telemetry.systemStatus}</StatusPill>

        <span
          className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] xl:inline-flex ${
            backendConnected
              ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300'
              : 'border-cyan-400/20 bg-cyan-400/5 text-cyan-300'
          }`}
          title={backendConnected ? 'Connected to Flask simulation API' : 'Running local browser simulation engine'}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${backendConnected ? 'bg-emerald-400' : 'bg-cyan-400'}`} />
          {backendConnected ? 'Flask Sync' : 'Local Sim Engine'}
        </span>
      </div>
    </header>
  )
}
