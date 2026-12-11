import { Outlet, useLocation } from 'react-router-dom'
import { OverviewTopNav } from './OverviewTopNav'

export function AppShell() {
  const { pathname } = useLocation()
  const isOverview = pathname === '/'

  if (isOverview) {
    return (
      <div className="relative min-h-svh bg-[#030712] text-slate-100">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-svh overflow-x-hidden bg-[#030712] text-slate-100">
      {/* Subtle Ekova-inspired ambient atmospheric background for sub-pages */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(16,185,129,0.12),transparent_42%),radial-gradient(ellipse_at_85%_10%,rgba(34,211,238,0.11),transparent_40%),radial-gradient(ellipse_at_50%_100%,rgba(6,78,59,0.08),transparent_45%)]" />
      <div className="relative z-10 flex min-h-svh flex-col">
        <OverviewTopNav />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-10 pt-3 sm:px-8">
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
