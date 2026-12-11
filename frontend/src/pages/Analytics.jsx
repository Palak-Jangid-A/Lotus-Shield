import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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
import { CleaningHistoryPanel } from '../components/dashboard/CleaningHistoryPanel'

const WEEKLY_DATA = [
  { day: 'Mon', expectedKwh: 2.45, actualKwh: 2.34, dustLossPct: 4.5 },
  { day: 'Tue', expectedKwh: 2.52, actualKwh: 2.31, dustLossPct: 8.3 },
  { day: 'Wed', expectedKwh: 2.48, actualKwh: 2.12, dustLossPct: 14.5 },
  { day: 'Thu', expectedKwh: 2.61, actualKwh: 2.49, dustLossPct: 4.6 },
  { day: 'Fri', expectedKwh: 2.55, actualKwh: 2.44, dustLossPct: 4.3 },
  { day: 'Sat', expectedKwh: 2.40, actualKwh: 2.18, dustLossPct: 9.2 },
  { day: 'Sun', expectedKwh: 2.64, actualKwh: 2.51, dustLossPct: 4.9 },
]

export default function Analytics() {
  const { telemetry, cleaningHistory } = useSimulation()

  const weeklyYield = WEEKLY_DATA.reduce((sum, d) => sum + d.actualKwh, 0).toFixed(2)
  const weeklyExpected = WEEKLY_DATA.reduce((sum, d) => sum + d.expectedKwh, 0).toFixed(2)
  const recoveryTotal = cleaningHistory.reduce((sum, c) => sum + c.powerRecoveredW, 0).toFixed(1)

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Historical Yield"
        title="Analytics & Recovery"
        description="Simulated 7-day generation analytics, soiling loss deltas, and cleaning return-on-water metrics."
        pills={[
          { label: '7-Day Archive (Sim)', tone: 'sim' },
          { label: `Live Perf ${telemetry.performancePct}%`, tone: 'live' },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Weekly Actual Yield"
          value={weeklyYield}
          unit="kWh"
          accent="emerald"
          hint={`Expected ${weeklyExpected} kWh (Simulated)`}
        />
        <MetricTile
          label="Cleaning Recovery"
          value={`+${recoveryTotal}`}
          unit="W"
          accent="cyan"
          hint="Cumulative restored peak power (Simulated)"
        />
        <MetricTile
          label="Avg Performance"
          value="92.8%"
          accent="emerald"
          hint="7-day fleet performance ratio (Simulated)"
        />
        <MetricTile
          label="Water Efficiency"
          value="98.4%"
          accent="cyan"
          hint="0.41 L avg per cycle (Simulated)"
        />
      </div>

      <GlassCard className="flex h-[360px] flex-col">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300">
              Energy Comparison
            </p>
            <h2 className="mt-1 text-base font-semibold text-white">7-Day Expected vs Actual Generation (kWh)</h2>
          </div>
          <SimBadge label="All Values Simulated" />
        </div>
        <div className="min-h-0 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={WEEKLY_DATA} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
              <XAxis dataKey="day" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: '#071324',
                  border: '1px solid rgba(34,211,238,0.25)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="expectedKwh" name="Expected kWh (Simulated)" fill="#22d3ee" radius={[6, 6, 0, 0]} />
              <Bar dataKey="actualKwh" name="Actual kWh (Simulated)" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <CleaningHistoryPanel history={cleaningHistory} />
    </div>
  )
}
