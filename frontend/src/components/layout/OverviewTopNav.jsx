import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useSimulation } from '../../context/useSimulation'

const TOP_LINKS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/panel-3d', label: '3D Panel' },
  { to: '/performance', label: 'Performance' },
  { to: '/dust', label: 'Dust Vision' },
  { to: '/cleaning', label: 'Cleaning' },
  { to: '/faults', label: 'Faults' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/lotus', label: 'Lotus Lab' },
]

export function OverviewTopNav() {
  const {
    telemetry,
    alerts,
    acknowledgeAlerts,
    liveStreaming,
    setLiveStreaming,
    autoCleanEnabled,
    setAutoCleanEnabled,
    autoCleanThreshold,
    setAutoCleanThreshold,
    backendConnected,
  } = useSimulation()

  const [openMenu, setOpenMenu] = useState(null)
  const activeAlertsCount = alerts.filter((a) => a.severity === 'warning' || a.severity === 'critical').length
  const toggleMenu = (name) => setOpenMenu((prev) => (prev === name ? null : name))

  const statusDot =
    telemetry.systemStatus === 'Optimal'
      ? 'bg-emerald-400'
      : telemetry.systemStatus === 'Cleaning'
        ? 'bg-cyan-400'
        : telemetry.systemStatus === 'Fault Watch' || telemetry.systemStatus === 'Degraded' || telemetry.systemStatus === 'Thermal Alert'
          ? 'bg-rose-400'
          : 'bg-amber-400'

  return (
    <header className="relative z-30 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 pt-5 pb-3 sm:px-8">
      {/* Left: SolarGuard AI Logo */}
      <Link to="/" className="group flex shrink-0 items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] transition-transform duration-300 group-hover:scale-105">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1">
            <path d="M4 14h16l-2-7H6l-2 7Z" strokeLinejoin="round" />
            <path d="M12 7v7M8 10.5h8M9 17h6M12 14v3" strokeLinecap="round" />
          </svg>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold tracking-tight text-white">SolarGuard AI</span>
          <span className="hidden rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-cyan-300 sm:inline-flex">
            Simulated
          </span>
        </div>
      </Link>

      {/* Center: Ekova-style translucent horizontal nav pill */}
      <nav
        aria-label="Primary navigation"
        className="order-3 flex w-full items-center justify-start gap-1 overflow-x-auto rounded-full border border-white/10 bg-[#08121f]/80 p-1.5 backdrop-blur-xl xl:order-2 xl:w-auto xl:justify-center"
      >
        {TOP_LINKS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-400/20 to-cyan-400/20 text-white shadow-[inset_0_0_0_1px_rgba(34,211,238,0.35)]'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
              }`
            }
          >
            {item.label}
            {item.to === '/faults' && activeAlertsCount > 0 && (
              <span className="ml-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400/25 px-1 font-mono text-[9px] text-amber-200">
                {activeAlertsCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Right: Status, Notifications, Settings */}
      <div className="relative order-2 flex items-center gap-2 xl:order-3">
        <span
          className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#08121f]/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md sm:inline-flex"
          title={backendConnected ? 'Connected to Flask simulation backend' : 'Running local simulation engine'}
        >
          <span className={`h-2 w-2 rounded-full ${statusDot}`} />
          <span>{telemetry.systemStatus}</span>
        </span>

        {/* Notifications */}
        <button
          type="button"
          onClick={() => toggleMenu('notifications')}
          aria-label="Notifications"
          className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition ${
            openMenu === 'notifications'
              ? 'border-cyan-400/45 bg-cyan-400/15 text-white'
              : 'border-white/10 bg-[#08121f]/80 text-slate-300 hover:border-cyan-400/35 hover:text-white'
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9 17a3 3 0 0 0 6 0" />
          </svg>
          {activeAlertsCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-400 px-1 font-mono text-[9px] font-bold text-slate-950">
              {activeAlertsCount}
            </span>
          )}
        </button>

        {/* Settings */}
        <button
          type="button"
          onClick={() => toggleMenu('settings')}
          aria-label="Simulation settings"
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
            openMenu === 'settings'
              ? 'border-cyan-400/45 bg-cyan-400/15 text-white'
              : 'border-white/10 bg-[#08121f]/80 text-slate-300 hover:border-cyan-400/35 hover:text-white'
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
          </svg>
        </button>

        {openMenu === 'notifications' && (
          <div className="absolute right-0 top-12 w-80 rounded-2xl border border-cyan-400/20 bg-[#07111f]/95 p-4 shadow-2xl backdrop-blur-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                Notifications (Sim)
              </span>
              {alerts.length > 0 && (
                <button
                  type="button"
                  onClick={acknowledgeAlerts}
                  className="text-[11px] text-slate-400 hover:text-white"
                >
                  Clear all
                </button>
              )}
            </div>
            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {alerts.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">No active alerts.</p>
              ) : (
                alerts.slice(0, 5).map((alert) => (
                  <div key={alert.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="uppercase text-emerald-300">{alert.severity}</span>
                      <span>{alert.timestamp}</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-white">{alert.title}</p>
                  </div>
                ))
              )}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
              <Link to="/faults" onClick={() => setOpenMenu(null)} className="text-cyan-300 hover:text-cyan-200">
                Fault Diagnosis →
              </Link>
              <Link to="/cleaning" onClick={() => setOpenMenu(null)} className="text-emerald-300 hover:text-emerald-200">
                Cleaning Loop →
              </Link>
            </div>
          </div>
        )}

        {openMenu === 'settings' && (
          <div className="absolute right-0 top-12 w-80 rounded-2xl border border-cyan-400/20 bg-[#07111f]/95 p-4 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                Simulation Controls
              </p>
              <span className="font-mono text-[10px] text-slate-400">
                {backendConnected ? 'Flask Sync' : 'Local Sim'}
              </span>
            </div>
            <div className="mt-3 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                <span className="text-slate-200">Live Telemetry Stream</span>
                <button
                  type="button"
                  onClick={() => setLiveStreaming((v) => !v)}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                    liveStreaming ? 'bg-emerald-400 text-slate-950' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {liveStreaming ? 'ON' : 'PAUSED'}
                </button>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                <span className="text-slate-200">Autonomous Cleaning</span>
                <button
                  type="button"
                  onClick={() => setAutoCleanEnabled((v) => !v)}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                    autoCleanEnabled ? 'bg-cyan-400 text-slate-950' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {autoCleanEnabled ? 'AUTO' : 'MANUAL'}
                </button>
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Auto-Wash Threshold (Sim)</span>
                  <span className="font-mono text-cyan-300">{autoCleanThreshold}%</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="30"
                  value={autoCleanThreshold}
                  onChange={(e) => setAutoCleanThreshold(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-400"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
