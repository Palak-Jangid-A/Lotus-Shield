export function GlassCard({ children, className = '', glow = false }) {
  return (
    <div className={`ekova-card rounded-3xl p-5 sm:p-6 ${glow ? 'glow-ring' : ''} ${className}`}>
      {children}
    </div>
  )
}
