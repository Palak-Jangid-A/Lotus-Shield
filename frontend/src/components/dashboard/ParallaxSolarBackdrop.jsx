import { useEffect, useRef } from 'react'
import solarHeroImg from '../../assets/solar-hero-bg.jpg'

export function ParallaxSolarBackdrop({ scrollContainerRef, intensity = 1 }) {
  const layerRef = useRef(null)
  const targetRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0, scrollY: 0 })
  const currentRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0, scrollY: 0 })

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) return undefined

    const handlePointerMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5 // -0.5 .. 0.5
      const ny = e.clientY / window.innerHeight - 0.5
      targetRef.current.ry = nx * 2.4 * intensity
      targetRef.current.rx = -ny * 2.0 * intensity
      targetRef.current.tx = -nx * 18 * intensity
      targetRef.current.ty = -ny * 12 * intensity
    }

    const scrollEl = scrollContainerRef?.current
    const handleScroll = () => {
      const y = scrollEl ? scrollEl.scrollTop : window.scrollY
      targetRef.current.scrollY = Math.min(260, y)
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    if (scrollEl) {
      scrollEl.addEventListener('scroll', handleScroll, { passive: true })
    } else {
      window.addEventListener('scroll', handleScroll, { passive: true })
    }

    let rafId
    const animate = () => {
      const cur = currentRef.current
      const tgt = targetRef.current
      const ease = 0.06

      cur.rx += (tgt.rx - cur.rx) * ease
      cur.ry += (tgt.ry - cur.ry) * ease
      cur.tx += (tgt.tx - cur.tx) * ease
      cur.ty += (tgt.ty - cur.ty) * ease
      cur.scrollY += (tgt.scrollY - cur.scrollY) * ease

      if (layerRef.current) {
        const depthScale = 1.06 + cur.scrollY * 0.00025
        const scrollShiftY = -cur.scrollY * 0.14
        layerRef.current.style.transform = `perspective(1400px) translate3d(${cur.tx.toFixed(2)}px, ${(cur.ty + scrollShiftY).toFixed(2)}px, 0) rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg) scale(${depthScale.toFixed(4)})`
      }

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', handlePointerMove)
      if (scrollEl) {
        scrollEl.removeEventListener('scroll', handleScroll)
      } else {
        window.removeEventListener('scroll', handleScroll)
      }
    }
  }, [scrollContainerRef, intensity])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030712]">
      {/* Interactive 3D parallax solar panel layer */}
      <div
        ref={layerRef}
        className="absolute inset-0 will-change-transform"
        style={{
          transform: 'perspective(1400px) scale(1.06)',
        }}
      >
        <img
          src={solarHeroImg}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-[62%_24%] opacity-85 brightness-95 contrast-110"
        />
      </div>

      {/* Subtle emerald & cyan atmospheric glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_58%_28%,rgba(16,185,129,0.18),transparent_52%),radial-gradient(ellipse_at_78%_18%,rgba(34,211,238,0.14),transparent_48%)]" />

      {/* Dark readability vignette matching Ekova composition */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#030712]/92 via-[#040c18]/58 to-[#030712]/78" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/65 via-transparent to-[#030712]" />
    </div>
  )
}
