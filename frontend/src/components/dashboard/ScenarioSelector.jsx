import { useSimulation } from '../../context/useSimulation'
import { GlassCard } from '../ui/GlassCard'
import { SimBadge } from '../ui/SimBadge'

export function ScenarioSelector() {
  const { scenario, scenarios, selectScenario, triggerCleaning, runVirtualInspection, cleaningStatus } =
    useSimulation()

  const isBusy = cleaningStatus === 'Arming' || cleaningStatus === 'Spraying' || cleaningStatus === 'Rinsing'

  return (
    <GlassCard className="mb-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300">
              Scenario Selector
            </p>
            <SimBadge label="Simulated Environment" />
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Inject synthetic environmental or fault conditions into SG-ARRAY-01 to observe real-time response.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => runVirtualInspection()}
            className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-2 text-xs font-medium text-cyan-200 transition hover:border-cyan-300/60 hover:bg-cyan-400/20"
          >
            Run Virtual Dust Scan
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => triggerCleaning('Manual Overview Trigger')}
            className="rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.28)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isBusy ? `Cleaning: ${cleaningStatus}…` : 'Trigger Cleaning Cycle'}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {scenarios.map((item) => {
          const active = item.id === scenario
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectScenario(item.id)}
              className={`group rounded-xl border p-3 text-left transition-all duration-200 ${
                active
                  ? 'border-emerald-400/50 bg-gradient-to-br from-emerald-400/15 to-cyan-400/10 shadow-[0_0_20px_rgba(16,185,129,0.12)]'
                  : 'border-white/10 bg-slate-900/40 hover:border-cyan-400/30 hover:bg-slate-900/70'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className={`text-xs font-semibold ${active ? 'text-emerald-200' : 'text-slate-200'}`}>
                  {item.shortLabel}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    active ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-600 group-hover:bg-cyan-400/60'
                  }`}
                />
              </div>
              <p className="mt-1 font-mono text-[10px] text-slate-400">
                {item.irradianceBase} W/m² · {item.dustBase}% dust (Sim)
              </p>
            </button>
          )
        })}
      </div>
    </GlassCard>
  )
}
