import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { GlassCard } from '../ui/GlassCard'
import { SimBadge } from '../ui/SimBadge'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-cyan-400/25 bg-[#071324]/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-slate-300">{label}</span>
        <SimBadge label="Simulated" />
      </div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="font-mono font-medium text-white">
              {entry.value} {entry.dataKey === 'performancePct' ? '%' : entry.dataKey === 'irradianceWm2' ? 'W/m²' : 'W'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PowerComparisonChart({ series }) {
  return (
    <GlassCard className="flex h-[360px] flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300">
              Real-Time Power Stream
            </p>
            <SimBadge label="All Values Simulated" />
          </div>
          <h2 className="mt-1 text-base font-semibold text-white">
            Expected vs Actual Power Output (W)
          </h2>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            Expected (Sim)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Actual (Sim)
          </span>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="expectedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.42} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="time"
              stroke="#64748b"
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              stroke="#64748b"
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              domain={[0, 500]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
            <Area
              type="monotone"
              dataKey="expectedW"
              name="Expected Power (Simulated)"
              stroke="#22d3ee"
              strokeWidth={2}
              strokeDasharray="5 4"
              fill="url(#expectedGrad)"
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="actualW"
              name="Actual Power (Simulated)"
              stroke="#10b981"
              strokeWidth={2.5}
              fill="url(#actualGrad)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  )
}
