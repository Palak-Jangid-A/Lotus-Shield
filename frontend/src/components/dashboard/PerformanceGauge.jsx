import { GlassCard } from '../ui/GlassCard'
import { SimBadge } from '../ui/SimBadge'

export function PerformanceGauge({ telemetry }) {
  const pct = telemetry.performancePct
  const radius = 56
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (Math.min(100, Math.max(0, pct)) / 100) * circumference

  const strokeColor = pct >= 88 ? '#10b981' : pct >= 72 ? '#22d3ee' : '#f59e0b'
  const statusLabel = pct >= 88 ? 'High Efficiency' : pct >= 72 ? 'Moderate Loss' : 'Action Recommended'
  const powerDelta = Number((telemetry.expectedPowerW - telemetry.actualPowerW).toFixed(1))

  return (
    <GlassCard hover className="flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
            Performance Ratio
          </p>
          <h2 className="mt-1 text-base font-semibold text-white">Array Performance %</h2>
        </div>
        <SimBadge label="Simulated" />
      </div>

      <div className="my-4 flex flex-col items-center justify-center sm:flex-row sm:justify-around">
        <div className="relative flex h-36 w-36 items-center justify-center">
          <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="rgba(148,163,184,0.14)"
              strokeWidth="10"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 500ms ease, stroke 300ms ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-bold tracking-tight text-white">{pct}%</span>
            <span className="font-mono text-[9px] uppercase tracking-widest text-cyan-300">Simulated</span>
          </div>
        </div>

        <div className="mt-4 space-y-2.5 text-xs sm:mt-0">
          <div className="rounded-xl border border-white/10 bg-slate-900/50 px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Status</p>
            <p className="mt-0.5 font-semibold text-emerald-300">{statusLabel}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-900/50 px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Power Deficit (Simulated)
            </p>
            <p className="mt-0.5 font-mono font-semibold text-amber-300">-{powerDelta} W</p>
          </div>
        </div>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-3 text-xs">
        <div className="flex items-center justify-between text-slate-300">
          <span>Soiling Loss (Simulated)</span>
          <span className="font-mono text-amber-300">-{telemetry.soilingLossW} W</span>
        </div>
        <div className="flex items-center justify-between text-slate-300">
          <span>Thermal Derating (Simulated)</span>
          <span className="font-mono text-cyan-300">-{telemetry.thermalLossW} W</span>
        </div>
        <div className="flex items-center justify-between text-slate-300">
          <span>Shading / Fault Loss (Simulated)</span>
          <span className="font-mono text-rose-300">-{telemetry.otherLossW} W</span>
        </div>
      </div>
    </GlassCard>
  )
}
