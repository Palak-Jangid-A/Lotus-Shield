import { GlassCard } from '../ui/GlassCard'
import { SimBadge } from '../ui/SimBadge'

const SEVERITY_STYLES = {
  critical: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
  warning: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  resolved: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  info: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-200',
}

export function AlertsPanel({ alerts, onClear }) {
  return (
    <GlassCard className="flex flex-col">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-amber-300">
              Event Stream
            </p>
            <SimBadge label="Simulated Alerts" />
          </div>
          <h2 className="mt-1 text-base font-semibold text-white">Recent Alerts</h2>
        </div>
        {alerts.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg border border-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-400 transition hover:border-cyan-400/30 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      <div className="max-h-[290px] flex-1 space-y-2.5 overflow-y-auto pr-1">
        {alerts.length === 0 ? (
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-center text-xs text-slate-400">
            No active simulated alerts. Array SG-ARRAY-01 nominal.
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="rounded-xl border border-white/10 bg-slate-900/45 p-3 transition hover:border-cyan-400/25"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider ${
                    SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.info
                  }`}
                >
                  {alert.severity}
                </span>
                <span className="font-mono text-[10px] text-slate-500">{alert.timestamp} · Sim</span>
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-100">{alert.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{alert.detail}</p>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  )
}
