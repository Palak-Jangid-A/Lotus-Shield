import { GlassCard } from '../ui/GlassCard'
import { SimBadge } from '../ui/SimBadge'

export function CleaningHistoryPanel({ history }) {
  return (
    <GlassCard className="flex flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
              Hydro-Wash Log
            </p>
            <SimBadge label="Simulated History" />
          </div>
          <h2 className="mt-1 text-base font-semibold text-white">Cleaning Activity History</h2>
        </div>
        <span className="font-mono text-[11px] text-slate-400">{history.length} recent cycles (Sim)</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <th className="pb-2.5 pr-3">Cycle</th>
              <th className="pb-2.5 pr-3">Time (Sim)</th>
              <th className="pb-2.5 pr-3">Trigger</th>
              <th className="pb-2.5 pr-3">Dust Δ (Sim)</th>
              <th className="pb-2.5 pr-3">Recovered (Sim)</th>
              <th className="pb-2.5 pr-3">Water (Sim)</th>
              <th className="pb-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {history.map((item) => (
              <tr key={item.id} className="transition hover:bg-white/[0.02]">
                <td className="py-2.5 pr-3 font-mono text-cyan-300">{item.id}</td>
                <td className="py-2.5 pr-3 font-mono text-slate-300">{item.timestamp}</td>
                <td className="py-2.5 pr-3 text-slate-200">{item.trigger}</td>
                <td className="py-2.5 pr-3 font-mono text-slate-300">
                  {item.dustBeforePct}% → <span className="text-emerald-300">{item.dustAfterPct}%</span>
                </td>
                <td className="py-2.5 pr-3 font-mono font-semibold text-emerald-300">
                  +{item.powerRecoveredW} W
                </td>
                <td className="py-2.5 pr-3 font-mono text-cyan-200">{item.waterUsedL} L</td>
                <td className="py-2.5">
                  <span className="inline-flex items-center rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
