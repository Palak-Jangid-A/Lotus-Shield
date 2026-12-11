import { GlassCard } from './GlassCard'
import { SimBadge } from './SimBadge'

const ACCENTS = {
  emerald: 'text-emerald-300',
  cyan: 'text-cyan-300',
  amber: 'text-amber-300',
  rose: 'text-rose-300',
  slate: 'text-slate-100',
}

export function MetricTile({
  label,
  value,
  unit = '',
  hint,
  accent = 'emerald',
  badgeText = 'Sim',
  progress = null,
}) {
  return (
    <GlassCard className="flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-300">{label}</p>
          <SimBadge label={badgeText} />
        </div>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className={`text-2xl font-semibold tracking-tight sm:text-3xl ${ACCENTS[accent] || ACCENTS.emerald}`}>
            {value}
          </span>
          {unit ? <span className="font-mono text-xs text-slate-400">{unit}</span> : null}
        </div>
      </div>

      {typeof progress === 'number' ? (
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              accent === 'amber'
                ? 'bg-gradient-to-r from-amber-400 to-orange-400'
                : accent === 'rose'
                  ? 'bg-gradient-to-r from-rose-400 to-amber-400'
                  : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
            }`}
            style={{ width: `${Math.max(4, Math.min(100, progress))}%` }}
          />
        </div>
      ) : null}

      {hint ? <p className="mt-2.5 text-xs text-slate-400">{hint}</p> : null}
    </GlassCard>
  )
}
