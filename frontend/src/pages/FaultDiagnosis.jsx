import { useSimulation } from '../context/useSimulation'
import { GlassCard } from '../components/ui/GlassCard'
import { MetricTile } from '../components/ui/MetricTile'
import { PageHeader } from '../components/ui/PageHeader'
import { SimBadge } from '../components/ui/SimBadge'
import { AlertsPanel } from '../components/dashboard/AlertsPanel'

export default function FaultDiagnosis() {
  const { telemetry, alerts, acknowledgeAlerts, selectScenario } = useSimulation()

  const dustClearedButLowPower = telemetry.dustCoveragePct < 6 && telemetry.performancePct < 82

  const hypotheses = [
    {
      name: 'Surface Soiling Attenuation',
      score: Math.min(96, Math.round(telemetry.dustCoveragePct * 3.1)),
      action: 'Run virtual hydro-wash cycle',
    },
    {
      name: 'String / Microcrack / Wiring Fault',
      score: telemetry.faultLossPct > 0 ? Math.min(97, Math.round(48 + telemetry.faultLossPct * 2.3)) : 6,
      action: 'Isolate string, verify bypass diodes & MC4 connectors',
    },
    {
      name: 'Cell Thermal Derating / Hot Spot',
      score: telemetry.panelTempC >= 52 ? Math.min(93, Math.round((telemetry.panelTempC - 35) * 2.9)) : 10,
      action: 'Inspect rear ventilation & thermal junction hotspots',
    },
    {
      name: 'Partial Shading / Obstruction',
      score: telemetry.shadingLossPct > 0 ? Math.min(91, 46 + telemetry.shadingLossPct * 2.8) : 7,
      action: 'Check nearby roof obstructions or localized shadow cast',
    },
  ].sort((a, b) => b.score - a.score)

  const primaryIssue = hypotheses[0]

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Diagnostics Engine"
        title="Fault Diagnosis"
        description="Automated root-cause scoring separating surface dust attenuation from thermal derating, shading, and non-dust electrical array faults."
        pills={[
          { label: `System: ${telemetry.systemStatus}`, tone: telemetry.systemStatus === 'Optimal' ? 'live' : 'warn' },
          { label: 'Simulated Rules Engine', tone: 'sim' },
        ]}
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectScenario('optimal')}
              className="rounded-full border border-emerald-400/35 bg-emerald-400/15 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/25"
            >
              Restore Optimal State
            </button>
            <button
              type="button"
              onClick={() => selectScenario('fault_shading')}
              className="rounded-full border border-rose-400/35 bg-rose-400/15 px-4 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-400/25"
            >
              Simulate Clean-Panel Fault
            </button>
          </div>
        }
      />

      {dustClearedButLowPower && (
        <div className="rounded-2xl border border-rose-400/35 bg-gradient-to-r from-rose-500/15 via-amber-500/10 to-transparent p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-rose-200">
              Non-Dust Fault Confirmed: Surface Clear ({telemetry.dustCoveragePct}% Dust), Output Remains Low ({telemetry.performancePct}% Perf · Simulated)
            </p>
            <SimBadge label="Alternative Fault Active" />
          </div>
          <p className="mt-1.5 text-xs text-slate-300">
            Second inspection ruled out soiling. Primary diagnostic focus shifted to <strong className="text-white">{primaryIssue.name}</strong>.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Primary Hypothesis"
          value={`${primaryIssue.score}%`}
          accent={primaryIssue.score > 55 ? 'rose' : 'emerald'}
          hint={`${primaryIssue.name} (Simulated)`}
        />
        <MetricTile
          label="Residual Non-Dust Loss"
          value={`-${Number((telemetry.thermalLossW + telemetry.otherLossW).toFixed(1))}`}
          unit="W"
          accent="cyan"
          hint="Thermal + electrical deficit (Simulated)"
        />
        <MetricTile
          label="String Voltage"
          value={telemetry.voltageV}
          unit="V"
          accent={telemetry.voltageV < 36 ? 'rose' : 'cyan'}
          hint="Baseline 40.5 V nominal (Simulated)"
        />
        <MetricTile
          label="Cell Temperature"
          value={telemetry.panelTempC}
          unit="°C"
          accent={telemetry.panelTempC >= 55 ? 'rose' : 'emerald'}
          hint="Thermal stress watch > 55°C (Simulated)"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300">
                Ranked Diagnostics
              </p>
              <h2 className="mt-1 text-base font-semibold text-white">Alternative Fault Probability Matrix</h2>
            </div>
            <SimBadge label="Simulated Scores" />
          </div>

          <div className="space-y-3.5">
            {hypotheses.map((item) => (
              <div key={item.name} className="rounded-xl border border-white/10 bg-slate-900/45 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{item.name}</span>
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    {item.score}% confidence (Simulated)
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.score >= 65
                        ? 'bg-gradient-to-r from-rose-400 to-amber-400'
                        : item.score >= 30
                          ? 'bg-gradient-to-r from-amber-400 to-cyan-400'
                          : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                    }`}
                    style={{ width: `${Math.max(4, item.score)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-400">Recommended action: {item.action}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        <AlertsPanel alerts={alerts} onClear={acknowledgeAlerts} />
      </div>
    </div>
  )
}
