import { useSimulation } from '../context/useSimulation'
import { GlassCard } from '../components/ui/GlassCard'
import { MetricTile } from '../components/ui/MetricTile'
import { PageHeader } from '../components/ui/PageHeader'
import { SimBadge } from '../components/ui/SimBadge'
import { CleaningHistoryPanel } from '../components/dashboard/CleaningHistoryPanel'

const STAGES = [
  { key: 'Arming', label: '1. Arm Nozzle Manifold', detail: 'Pressurize virtual micro-mist rail (Sim)' },
  { key: 'Spraying', label: '2. Pulsed Hydro Spray', detail: 'Dispense low-volume deionized mist (Sim)' },
  { key: 'Rinsing', label: '3. Lotus Runoff Sweep', detail: 'Gravity-assisted dust roll-off (Sim)' },
  { key: 'Completed', label: '4. Post-Wash Verify', detail: 'Confirm residual dust < 3% (Sim)' },
]

export default function CleaningSimulation() {
  const {
    telemetry,
    cleaningStatus,
    cleaningProgress,
    cleaningHistory,
    autoCleanThreshold,
    setAutoCleanThreshold,
    autoCleanEnabled,
    setAutoCleanEnabled,
    triggerCleaning,
  } = useSimulation()

  const isRunning = cleaningStatus === 'Arming' || cleaningStatus === 'Spraying' || cleaningStatus === 'Rinsing'
  const totalWaterL = cleaningHistory.reduce((acc, row) => acc + row.waterUsedL, 0).toFixed(2)
  const totalRecoveredW = cleaningHistory.reduce((acc, row) => acc + row.powerRecoveredW, 0).toFixed(1)

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Autonomous Hydro Loop"
        title="Cleaning Simulation"
        description="Virtual self-cleaning controller executing pulsed spray sequences and tracking simulated water efficiency — no physical pump connected."
        pills={[
          { label: `Status: ${cleaningStatus}`, tone: isRunning ? 'sim' : 'live' },
          { label: 'Software Hydro Twin', tone: 'sim' },
        ]}
        actions={
          <button
            type="button"
            disabled={isRunning}
            onClick={() => triggerCleaning('Cleaning Console Trigger')}
            className="rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
          >
            {isRunning ? `Cycle Running: ${cleaningStatus}…` : 'Start Simulated Cleaning Cycle'}
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Cleaning Status"
          value={cleaningStatus}
          accent={isRunning ? 'cyan' : 'emerald'}
          progress={cleaningProgress || null}
          hint="Real-time actuator state (Simulated)"
        />
        <MetricTile
          label="Current Dust Level"
          value={`${telemetry.dustCoveragePct}%`}
          accent={telemetry.dustCoveragePct >= 15 ? 'amber' : 'emerald'}
          hint="Target < 3.0% after wash (Simulated)"
        />
        <MetricTile
          label="Cumulative Water"
          value={totalWaterL}
          unit="L"
          accent="cyan"
          hint={`Across ${cleaningHistory.length} logged cycles (Sim)`}
        />
        <MetricTile
          label="Power Restored"
          value={`+${totalRecoveredW}`}
          unit="W"
          accent="emerald"
          hint="Total recovered output (Simulated)"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300">Sequence Pipeline</p>
              <h2 className="mt-1 text-base font-semibold text-white">Hydro-Wash State Machine</h2>
            </div>
            <SimBadge label="Simulated Cycle" />
          </div>

          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
              style={{ width: `${Math.max(4, cleaningProgress)}%` }}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {STAGES.map((stage) => {
              const active = cleaningStatus === stage.key
              return (
                <div
                  key={stage.key}
                  className={`rounded-xl border p-3.5 transition ${
                    active
                      ? 'border-cyan-400/50 bg-cyan-400/15 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                      : 'border-white/10 bg-slate-900/45'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${active ? 'text-cyan-200' : 'text-slate-200'}`}>
                      {stage.label}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        active ? 'animate-ping bg-cyan-300' : 'bg-slate-600'
                      }`}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">{stage.detail}</p>
                </div>
              )
            })}
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">Automation Rules</p>
              <SimBadge label="Simulated" />
            </div>
            <h2 className="mt-1 text-base font-semibold text-white">Auto-Clean Trigger</h2>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/50 p-3">
              <div>
                <p className="text-xs font-semibold text-white">Autonomous Wash</p>
                <p className="text-[11px] text-slate-400">Trigger when dust exceeds threshold</p>
              </div>
              <button
                type="button"
                onClick={() => setAutoCleanEnabled((v) => !v)}
                className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                  autoCleanEnabled
                    ? 'bg-emerald-400 text-slate-950 font-semibold'
                    : 'border border-white/15 bg-slate-800 text-slate-300'
                }`}
              >
                {autoCleanEnabled ? 'Enabled' : 'Manual'}
              </button>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Dust Threshold (Simulated)</span>
                <span className="font-mono font-semibold text-cyan-300">{autoCleanThreshold}%</span>
              </div>
              <input
                type="range"
                min="8"
                max="30"
                value={autoCleanThreshold}
                onChange={(e) => setAutoCleanThreshold(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-400"
              />
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Superhydrophobic surface angle accelerates droplet shedding, reducing simulated water usage by ~62%.
          </p>
        </GlassCard>
      </div>

      <CleaningHistoryPanel history={cleaningHistory} />
    </div>
  )
}
