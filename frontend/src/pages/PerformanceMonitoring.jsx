import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useSimulation } from '../context/useSimulation'
import { GlassCard } from '../components/ui/GlassCard'
import { MetricTile } from '../components/ui/MetricTile'
import { PageHeader } from '../components/ui/PageHeader'
import { SimBadge } from '../components/ui/SimBadge'
import { PowerComparisonChart } from '../components/dashboard/PowerComparisonChart'

export default function PerformanceMonitoring() {
  const { telemetry, series } = useSimulation()

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Telemetry Stream"
        title="Performance Monitoring"
        description="Real-time simulated wattage, electrical parameters, and performance ratio curves for SG-ARRAY-01."
        pills={[
          { label: 'Recharts Real-Time', tone: 'sim' },
          { label: `Scenario: ${telemetry.scenarioLabel}`, tone: 'live' },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Expected Power"
          value={telemetry.expectedPowerW}
          unit="W"
          accent="cyan"
          hint="Model irradiance baseline (Simulated)"
        />
        <MetricTile
          label="Actual Power"
          value={telemetry.actualPowerW}
          unit="W"
          accent="emerald"
          hint="Post-loss DC output (Simulated)"
        />
        <MetricTile
          label="Performance Ratio"
          value={`${telemetry.performancePct}%`}
          accent="emerald"
          hint="Actual / Expected ratio (Simulated)"
        />
        <MetricTile
          label="DC Bus (V · A)"
          value={`${telemetry.voltageV}V · ${telemetry.currentA}A`}
          accent="cyan"
          hint={`Panel temp ${telemetry.panelTempC} °C (Simulated)`}
        />
      </div>

      <PowerComparisonChart series={series} />

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard className="flex h-[320px] flex-col">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
                Efficiency Trend
              </p>
              <h2 className="mt-1 text-base font-semibold text-white">Performance Percentage (%)</h2>
            </div>
            <SimBadge label="Simulated" />
          </div>
          <div className="min-h-0 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 10 }} domain={[40, 100]} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#071324',
                    border: '1px solid rgba(16,185,129,0.3)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="performancePct"
                  name="Performance % (Simulated)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="flex h-[320px] flex-col">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300">
                Thermal & Flux
              </p>
              <h2 className="mt-1 text-base font-semibold text-white">Irradiance (W/m²) & Temp (°C)</h2>
            </div>
            <SimBadge label="Simulated" />
          </div>
          <div className="min-h-0 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="irrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#071324',
                    border: '1px solid rgba(34,211,238,0.25)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area
                  type="monotone"
                  dataKey="irradianceWm2"
                  name="Irradiance W/m² (Simulated)"
                  stroke="#22d3ee"
                  fill="url(#irrGrad)"
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
