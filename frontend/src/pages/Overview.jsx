import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useSimulation } from '../context/useSimulation'
import { OverviewTopNav } from '../components/layout/OverviewTopNav'
import { ParallaxSolarBackdrop } from '../components/dashboard/ParallaxSolarBackdrop'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'

function CardArrowLink({ to, label }) {
  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/15 hover:text-white"
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  )
}

function SimTag({ text = 'Simulated' }) {
  return (
    <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan-300/90">
      {text}
    </span>
  )
}

const WEATHER_MAP = {
  optimal: 'Clear Sky',
  light_dust: 'Dry & Dusty',
  heavy_soiling: 'Heavy Particulate',
  cloud_transient: 'Overcast · Low Sun',
  thermal_derating: 'High UV · Hot',
  fault_shading: 'Clear · Array Check',
}

export default function Overview() {
  const navigate = useNavigate()
  const scrollRef = useRef(null)
  const {
    scenario,
    scenarios,
    telemetry,
    series,
    alerts,
    cleaningStatus,
    lastInspection,
    inspecting,
    selectScenario,
    runVirtualInspection,
    triggerCleaning,
  } = useSimulation()

  const isBusyCleaning =
    cleaningStatus === 'Arming' || cleaningStatus === 'Spraying' || cleaningStatus === 'Rinsing'

  // Performance radial gauge calculations
  const perfPct = telemetry.performancePct
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (Math.min(100, Math.max(0, perfPct)) / 100) * circumference
  const perfColor = perfPct >= 88 ? '#10b981' : perfPct >= 72 ? '#22d3ee' : '#f59e0b'
  const perfStatusText =
    perfPct >= 88 ? 'Optimal Output' : perfPct >= 72 ? 'Moderate Loss' : 'Attention Needed'

  // Simulated cumulative energy generated today (kWh) derived smoothly from live output
  const totalEnergyKwh = Number((1.65 + (telemetry.actualPowerW / 450) * 1.15).toFixed(2))
  const energyProgressPct = Math.min(100, Math.round((totalEnergyKwh / 3.2) * 100))

  const latestAlert = alerts[0]
  const weatherLabel = WEATHER_MAP[scenario] || 'Clear Sky'

  return (
    <div ref={scrollRef} className="relative min-h-svh overflow-x-hidden text-slate-100">
      {/* Interactive 3D / Parallax Solar Array Background */}
      <ParallaxSolarBackdrop scrollContainerRef={scrollRef} />

      <div className="relative z-10 flex min-h-svh flex-col">
        <OverviewTopNav />

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-4 pb-10 pt-4 sm:px-8">
          {/* HERO SECTION */}
          <section className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8 lg:pt-4">
            {/* Hero Left: Heading, Subtitle, Status Indicators, CTAs & Compact Scenario Selector */}
            <div className="lg:col-span-6 xl:col-span-6">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-[#071422]/75 px-3 py-1 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                  {telemetry.panelId} · Software Simulation
                </span>
              </div>

              <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl xl:text-[54px]">
                Powering a Smarter{' '}
                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                  Solar Future.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300/90 sm:text-base">
                Intelligent monitoring. Autonomous cleaning. Predictive fault detection.
              </p>

              {/* Small circular system status indicators (Ekova-style triad) */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <div
                  className="flex items-center gap-2 rounded-full border border-white/12 bg-[#08121f]/80 px-3 py-1.5 backdrop-blur-md"
                  title="Simulation Mode"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="text-[11px] font-medium text-slate-200">Sim Active</span>
                </div>

                <div
                  className="flex items-center gap-2 rounded-full border border-white/12 bg-[#08121f]/80 px-3 py-1.5 backdrop-blur-md"
                  title="System Health"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      telemetry.systemStatus === 'Optimal'
                        ? 'bg-emerald-400'
                        : telemetry.systemStatus === 'Fault Watch' || telemetry.systemStatus === 'Degraded'
                          ? 'bg-rose-400'
                          : 'bg-amber-400'
                    }`}
                  />
                  <span className="text-[11px] font-medium text-slate-200">{telemetry.systemStatus}</span>
                </div>

                <div
                  className="flex items-center gap-2 rounded-full border border-white/12 bg-[#08121f]/80 px-3 py-1.5 backdrop-blur-md"
                  title="Cleaning Loop"
                >
                  <span className="h-2 w-2 rounded-full bg-cyan-400" />
                  <span className="text-[11px] font-medium text-slate-200">Wash: {cleaningStatus}</span>
                </div>
              </div>

              {/* Hero CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={inspecting}
                  onClick={() => runVirtualInspection(null, null, 'Hero OpenCV Inspection')}
                  className="rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-xs font-semibold tracking-wide text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.3)] transition hover:brightness-110 disabled:opacity-60 sm:text-sm"
                >
                  {inspecting ? 'Inspecting Surface…' : 'Run Inspection'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/panel-3d')}
                  className="rounded-full border border-white/15 bg-[#08121f]/75 px-5 py-2.5 text-xs font-medium text-slate-100 backdrop-blur-md transition hover:border-cyan-400/40 hover:bg-white/10 sm:text-sm"
                >
                  View Solar Array
                </button>
              </div>
            </div>

            {/* Hero Right: Two Floating Cards (Power Generation & System Performance) */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6 xl:col-span-6">
              {/* CARD 1 – POWER GENERATION (Metric 1: Actual Power) */}
              <div className="ekova-card flex flex-col justify-between rounded-3xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium text-slate-300">Power Generation</p>
                      <SimTag text="Sim" />
                    </div>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        <AnimatedNumber value={telemetry.actualPowerW} decimals={1} />
                      </span>
                      <span className="font-mono text-sm text-emerald-300">W</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">Actual output (Simulated)</p>
                  </div>
                  <CardArrowLink to="/performance" label="Open Performance Monitoring" />
                </div>

                {/* Small live vertical bar trend graph (Ekova-style bars) */}
                <div className="mt-4 h-28 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={series.slice(-14)} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                        contentStyle={{
                          background: '#07111f',
                          border: '1px solid rgba(34,211,238,0.25)',
                          borderRadius: 10,
                          fontSize: 11,
                        }}
                        formatter={(val) => [`${val} W (Sim)`, 'Actual']}
                      />
                      <Bar dataKey="actualW" radius={[4, 4, 4, 4]} isAnimationActive={false}>
                        {series.slice(-14).map((entry, idx) => (
                          <Cell
                            key={`${entry.time}-${idx}`}
                            fill={idx >= 11 ? '#10b981' : idx % 2 === 0 ? '#e2e8f0' : 'rgba(148,163,184,0.35)'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* CARD 2 – SYSTEM PERFORMANCE (Metric 3: Performance Efficiency %) */}
              <div className="ekova-card flex flex-col justify-between rounded-3xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium text-slate-300">System Performance</p>
                      <SimTag text="Sim" />
                    </div>
                  </div>
                  <CardArrowLink to="/faults" label="Open Fault Diagnosis" />
                </div>

                <div className="my-2 flex flex-col items-center justify-center">
                  <div className="relative flex h-32 w-32 items-center justify-center">
                    <svg className="h-32 w-32 -rotate-90" viewBox="0 0 124 124">
                      <circle
                        cx="62"
                        cy="62"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="8"
                        strokeDasharray="3 3"
                      />
                      <circle
                        cx="62"
                        cy="62"
                        r={radius}
                        fill="none"
                        stroke={perfColor}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        style={{ transition: 'stroke-dashoffset 500ms ease, stroke 300ms ease' }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-2xl font-semibold tracking-tight text-white">
                        <AnimatedNumber value={telemetry.performancePct} decimals={1} />%
                      </span>
                      <span className="mt-0.5 text-[10px] text-slate-400">{perfStatusText}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Efficiency ratio (Sim)</span>
                  <span className="font-mono text-emerald-300">{telemetry.scenarioLabel}</span>
                </div>
              </div>
            </div>
          </section>

          {/* COMPACT SCENARIO SELECTOR */}
          <section aria-label="Scenario selector" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#07111f]/75 px-4 py-2.5 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                Scenario
              </span>
              <SimTag text="6 Modes" />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {scenarios.map((item) => {
                const active = item.id === scenario
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectScenario(item.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 ${
                      active
                        ? 'bg-gradient-to-r from-emerald-400/25 to-cyan-400/25 text-white shadow-[inset_0_0_0_1px_rgba(16,185,129,0.45)]'
                        : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                )
              })}
            </div>
          </section>

          {/* MIDDLE SECTION: Left (Total Energy + Dust Coverage) & Right (Expected vs Actual Power Chart) */}
          <section className="grid gap-4 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-4">
              {/* Total Energy Generated */}
              <div className="ekova-card flex flex-col justify-between rounded-3xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium text-slate-300">Total Energy Generated</p>
                      <SimTag text="Sim" />
                    </div>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-3xl font-semibold tracking-tight text-white">
                        <AnimatedNumber value={totalEnergyKwh} decimals={2} />
                      </span>
                      <span className="font-mono text-xs text-slate-400">kWh</span>
                    </div>
                  </div>
                  <CardArrowLink to="/analytics" label="Open Analytics" />
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Today (Simulated)</span>
                    <span className="font-mono text-emerald-300">{energyProgressPct}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
                      style={{ width: `${energyProgressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Metric 4: Dust Coverage (%) */}
              <div className="ekova-card flex flex-1 flex-col justify-between rounded-3xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium text-slate-300">Dust Coverage</p>
                      <SimTag text="Sim" />
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span
                        className={`text-3xl font-semibold tracking-tight ${
                          telemetry.dustCoveragePct >= 15
                            ? 'text-amber-300'
                            : 'text-white'
                        }`}
                      >
                        <AnimatedNumber value={telemetry.dustCoveragePct} decimals={1} />%
                      </span>
                      <span className="text-xs text-slate-400">{telemetry.surfaceCondition}</span>
                    </div>
                  </div>
                  <CardArrowLink to="/dust" label="Open Dust Detection" />
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        telemetry.dustCoveragePct >= 15
                          ? 'bg-gradient-to-r from-amber-400 to-rose-400'
                          : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(5, telemetry.dustCoveragePct * 2.5))}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={isBusyCleaning}
                    onClick={() => triggerCleaning('Overview Quick Wash')}
                    className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-400/20 disabled:opacity-50"
                  >
                    {isBusyCleaning ? cleaningStatus : 'Clean'}
                  </button>
                </div>
              </div>
            </div>

            {/* Large Expected vs Actual Power Chart (Metric 2: Expected Power highlighted) */}
            <div className="ekova-card flex min-h-[300px] flex-col justify-between rounded-3xl p-5 lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-medium text-slate-300">Expected vs Actual Power</p>
                    <SimTag text="All Values Simulated" />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-4">
                    <span className="text-xl font-semibold text-white">
                      Expected:{' '}
                      <span className="text-cyan-300">
                        <AnimatedNumber value={telemetry.expectedPowerW} decimals={1} /> W
                      </span>
                    </span>
                    <span className="text-sm text-slate-400">
                      Actual:{' '}
                      <span className="font-mono text-emerald-300">{telemetry.actualPowerW} W</span>
                    </span>
                  </div>
                </div>
                <CardArrowLink to="/performance" label="Open Full Power Analytics" />
              </div>

              <div className="h-[215px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="ekovaExpGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="ekovaActGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.38} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
                    <XAxis
                      dataKey="time"
                      stroke="#64748b"
                      tick={{ fill: '#64748b', fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={28}
                    />
                    <YAxis
                      stroke="#64748b"
                      tick={{ fill: '#64748b', fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      domain={[0, 500]}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#07111f',
                        border: '1px solid rgba(34,211,238,0.22)',
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
                    <Area
                      type="monotone"
                      dataKey="expectedW"
                      name="Expected Power (W · Sim)"
                      stroke="#22d3ee"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      fill="url(#ekovaExpGrad)"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="actualW"
                      name="Actual Power (W · Sim)"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fill="url(#ekovaActGrad)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* BOTTOM SECTION: Strictly Two Compact Cards */}
          <section className="grid gap-4 md:grid-cols-2">
            {/* 1. Environmental Conditions */}
            <div className="ekova-card rounded-3xl p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-medium text-slate-300">Environmental Conditions</p>
                  <SimTag text="Sim" />
                </div>
                <CardArrowLink to="/lotus" label="Open Lotus Effect Lab" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div>
                  <p className="text-[11px] text-slate-400">Solar Irradiance</p>
                  <p className="mt-1 text-lg font-semibold text-cyan-300">
                    <AnimatedNumber value={telemetry.irradianceWm2} decimals={0} />{' '}
                    <span className="font-mono text-[11px] text-slate-400">W/m²</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Panel Temp</p>
                  <p
                    className={`mt-1 text-lg font-semibold ${
                      telemetry.panelTempC >= 55 ? 'text-amber-300' : 'text-white'
                    }`}
                  >
                    <AnimatedNumber value={telemetry.panelTempC} decimals={1} />{' '}
                    <span className="font-mono text-[11px] text-slate-400">°C</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Weather</p>
                  <p className="mt-1 text-sm font-medium text-emerald-300">{weatherLabel}</p>
                </div>
              </div>
            </div>

            {/* 2. Recent System Activity */}
            <div className="ekova-card rounded-3xl p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-medium text-slate-300">Recent System Activity</p>
                  <SimTag text="Sim" />
                </div>
                <CardArrowLink to="/cleaning" label="Open Cleaning & Activity" />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] text-slate-400">Latest Inspection</p>
                  <p className="mt-1 truncate text-sm font-medium text-white">
                    {lastInspection.coveragePct}% dust · {lastInspection.inspectedAt}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Cleaning Status</p>
                  <p className="mt-1 text-sm font-medium text-cyan-300">{cleaningStatus}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Latest Alert</p>
                  <p className="mt-1 truncate text-sm font-medium text-amber-200">
                    {latestAlert ? latestAlert.title : 'All systems nominal'}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
