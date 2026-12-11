import { useEffect, useRef, useState } from 'react'

export function AnimatedNumber({ value, decimals = 0, duration = 450 }) {
  const numericTarget = typeof value === 'number' && Number.isFinite(value) ? value : 0
  const [displayValue, setDisplayValue] = useState(numericTarget)
  const currentRef = useRef(numericTarget)

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (prefersReduced) {
      currentRef.current = numericTarget
      return undefined
    }

    const startVal = currentRef.current
    const delta = numericTarget - startVal
    if (Math.abs(delta) < 0.001) return undefined

    let rafId
    const startTime = performance.now()

    const step = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      const eased = 1 - (1 - progress) ** 3
      const nextVal = startVal + delta * eased
      currentRef.current = nextVal
      setDisplayValue(nextVal)
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        currentRef.current = numericTarget
      }
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [numericTarget, duration, prefersReduced])

  const shown = prefersReduced ? numericTarget : displayValue
  return <>{shown.toFixed(decimals)}</>
}
