import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../nav'
import { NavIcon } from '../icons/NavIcons'
import { useSimulation } from '../../context/useSimulation'

export function Sidebar({ collapsed, onToggle, mobileOpen = false, onCloseMobile }) {
  const { telemetry, alerts } = useSimulation()
  const activeAlertsCount = alerts.filter((a) => a.severity === 'warning' || a.severity === 'critical').length

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex h-full shrink-0 flex-col border-r border-cyan-400/15 bg-[#050d1a]/95 backdrop-blur-xl transition-all duration-300 md:static md:z-20 md:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      } ${collapsed ? 'w-[78px]' : 'w-[264px]'}`}
    >
      <div className={`flex items-center border-b border-cyan-400/10 px-4 py-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" strokeLinecap="round" />
            </svg>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-cyan-300">Control Centre</p>
              <p className="truncate text-sm font-semibold tracking-wide text-white">SOLARGUARD AI</p>
            </div>
          )}
        </div>
      </div>

      <nav className="mt-3 flex-1 space-y-1 overflow-y-auto px-3">
        {!collapsed && (
          <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-500">
            Navigation
          </p>
        )}
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            title={item.label}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-400/15 to-cyan-400/10 text-cyan-200 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.28)]'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-gradient-to-b from-emerald-400 to-cyan-400" />
                )}
                <NavIcon
                  name={item.icon}
                  className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isActive ? 'text-emerald-300' : ''
                  }`}
                />
                {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                {!collapsed && item.to === '/faults' && activeAlertsCount > 0 ? (
                  <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
                    {activeAlertsCount}
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-cyan-400/10 p-3">
        {!collapsed && (
          <div className="mb-3 rounded-xl border border-emerald-400/20 bg-gradient-to-br from-emerald-400/10 to-cyan-400/5 px-3 py-2.5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">Virtual Array</p>
              <span className="font-mono text-[10px] text-cyan-300">{telemetry.panelId}</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              All telemetry is software-simulated. No physical hardware connected.
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-400/35 hover:bg-cyan-400/10 hover:text-white"
        >
          <svg
            viewBox="0 0 24 24"
            className={`h-4 w-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {!collapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  )
}
