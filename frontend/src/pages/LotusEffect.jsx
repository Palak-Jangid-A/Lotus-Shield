import { useEffect, useRef, useState } from 'react'
import { GlassCard } from '../components/ui/GlassCard'
import { MetricTile } from '../components/ui/MetricTile'
import { PageHeader } from '../components/ui/PageHeader'
import { SimBadge } from '../components/ui/SimBadge'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'

function mulberry32(seed) {
  let a = seed
  return function next() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function createScatteredDust(count = 110, seed = 101) {
  const rand = mulberry32(seed)
  return Array.from({ length: count }).map(() => ({
    x: 26 + rand() * 548,
    y: 16 + rand() * 118,
    r: 1.6 + rand() * 2.8,
    alpha: 0.45 + rand() * 0.45,
    picked: false,
  }))
}

function spawnDropletBatch(count = 7) {
  const batch = []
  for (let i = 0; i < count; i++) {
    const laneX = 56 + i * 80 + (Math.random() * 18 - 9)
    batch.push({
      lane: 'coated',
      x: laneX,
      y: 8 + (i % 3) * 10,
      vx: (Math.random() - 0.5) * 0.35,
      vy: 1.45 + Math.random() * 0.6,
      r: 8.5 + (i % 3) * 1.4,
      dustCarried: 0,
      trail: [],
    })
    batch.push({
      lane: 'uncoated',
      x: laneX,
      y: 8 + (i % 3) * 10,
      vx: (Math.random() - 0.5) * 0.12,
      vy: 0.48 + Math.random() * 0.25,
      r: 10.5 + (i % 2) * 1.5,
      dustCarried: 0,
      trail: [],
    })
  }
  return batch
}

export default function LotusEffect() {
  const canvasRef = useRef(null)
  const [tiltDeg, setTiltDeg] = useState(24)
  const [contactAngle, setContactAngle] = useState(152)
  const [autoMist, setAutoMist] = useState(true)
  const [coatedRemainingPct, setCoatedRemainingPct] = useState(100)
  const [uncoatedRemainingPct, setUncoatedRemainingPct] = useState(100)

  const paramsRef = useRef({ tiltDeg: 24, contactAngle: 152, autoMist: true })
  const stateRef = useRef({
    coatedDust: createScatteredDust(110, 101),
    uncoatedDust: createScatteredDust(110, 202),
    droplets: spawnDropletBatch(6),
    tick: 0,
  })

  useEffect(() => {
    paramsRef.current = { tiltDeg, contactAngle, autoMist }
  }, [tiltDeg, contactAngle, autoMist])

  const releaseSpray = () => {
    stateRef.current.droplets = [...stateRef.current.droplets, ...spawnDropletBatch(7)]
  }

  const resetExperiment = () => {
    stateRef.current.coatedDust = createScatteredDust(110, Math.floor(Math.random() * 1000) + 10)
    stateRef.current.uncoatedDust = createScatteredDust(110, Math.floor(Math.random() * 1000) + 500)
    stateRef.current.droplets = spawnDropletBatch(5)
    setCoatedRemainingPct(100)
    setUncoatedRemainingPct(100)
  }

  // Derived physical indicators that react live to the sliders
  const runoffVelocityCms = Number(((tiltDeg / 18) * (contactAngle / 120) * 14.2).toFixed(1))
  const waterSavingsPct = Math.min(78, Math.max(28, Math.round((contactAngle - 95) * 0.85 + (tiltDeg - 10) * 0.45)))

  useEffect(() => {
    let rafId
    let frameCounter = 0

    const drawGlossyDroplet = (ctx, x, y, r, isCoated, dustCarried, angleDeg) => {
      ctx.save()
      ctx.translate(x, y)

      if (isCoated) {
        // Soft drop shadow beneath beaded sphere
        ctx.fillStyle = 'rgba(2, 6, 23, 0.45)'
        ctx.beginPath()
        ctx.ellipse(2, 3, r * 0.95, r * 0.85, 0, 0, Math.PI * 2)
        ctx.fill()

        // Spherical 3D water bead gradient
        const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.1, 0, 0, r)
        grad.addColorStop(0, 'rgba(224, 247, 255, 0.96)')
        grad.addColorStop(0.35, 'rgba(52, 211, 153, 0.72)')
        grad.addColorStop(0.8, 'rgba(14, 165, 233, 0.55)')
        grad.addColorStop(1, 'rgba(6, 78, 95, 0.85)')

        ctx.fillStyle = grad
        ctx.beginPath()
        const squash = angleDeg >= 145 ? 0.94 : 1.08
        ctx.ellipse(0, 0, r * squash, r / squash, 0, 0, Math.PI * 2)
        ctx.fill()

        // Crisp rim & bright specular highlight
        ctx.strokeStyle = 'rgba(167, 243, 208, 0.7)'
        ctx.lineWidth = 1
        ctx.stroke()

        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
        ctx.beginPath()
        ctx.ellipse(-r * 0.32, -r * 0.34, r * 0.24, r * 0.14, -0.5, 0, Math.PI * 2)
        ctx.fill()

        // Tiny trapped dust specks inside rolling droplet
        if (dustCarried > 0) {
          ctx.fillStyle = 'rgba(217, 179, 120, 0.85)'
          for (let k = 0; k < Math.min(4, dustCarried); k++) {
            ctx.beginPath()
            ctx.arc(((k % 2) - 0.5) * r * 0.45, (Math.floor(k / 2) - 0.5) * r * 0.4, 1.4, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      } else {
        // Flattened hydrophilic film / puddle with smeared edges
        const grad = ctx.createRadialGradient(0, -r * 0.1, r * 0.1, 0, 0, r * 1.6)
        grad.addColorStop(0, 'rgba(125, 211, 252, 0.42)')
        grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.22)')
        grad.addColorStop(1, 'rgba(14, 116, 144, 0.08)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.ellipse(0, 0, r * 1.55, r * 0.88, 0, 0, Math.PI * 2)
        ctx.fill()

        ctx.strokeStyle = 'rgba(125, 211, 252, 0.3)'
        ctx.lineWidth = 0.8
        ctx.stroke()
      }

      ctx.restore()
    }

    const drawContactAngleInset = (ctx, x, y, angle, accent) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.fillStyle = 'rgba(4, 12, 24, 0.72)'
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(0, 0, 96, 48, 8)
      ctx.fill()
      ctx.stroke()

      // Glass substrate line
      ctx.strokeStyle = '#64748b'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(12, 36)
      ctx.lineTo(84, 36)
      ctx.stroke()

      // Side-profile droplet shape based on contact angle
      ctx.fillStyle = accent
      ctx.beginPath()
      if (angle >= 120) {
        const bulge = ((angle - 110) / 55) * 4
        ctx.arc(48, 25 - bulge * 0.3, 12, Math.PI * 0.2, Math.PI * 0.8, true)
        ctx.closePath()
      } else {
        ctx.ellipse(48, 35, 20, 7, 0, Math.PI, 0, false)
        ctx.closePath()
      }
      ctx.fill()

      ctx.fillStyle = '#e2e8f0'
      ctx.font = '600 10px monospace'
      ctx.fillText(`${angle}°`, 10, 15)
      ctx.restore()
    }

    const render = () => {
      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')
        const { tiltDeg: curTilt, contactAngle: curAngle, autoMist: mistOn } = paramsRef.current
        const { coatedDust, uncoatedDust, droplets } = stateRef.current
        frameCounter += 1

        // Periodically spawn droplets when Continuous Mist is enabled
        if (mistOn && frameCounter % 75 === 0 && droplets.length < 28) {
          stateRef.current.droplets.push(...spawnDropletBatch(3))
        }

        ctx.clearRect(0, 0, 620, 440)

        const speedFactor = Math.max(0.45, Math.sin((curTilt * Math.PI) / 180) * 2.55)
        const angleFactor = Math.max(0.65, curAngle / 140)

        // Update droplet positions & dust pickup
        const nextDroplets = []
        stateRef.current.droplets.forEach((drop) => {
          const isCoated = drop.lane === 'coated'
          const stepY = drop.vy * speedFactor * (isCoated ? 1.55 * angleFactor : 0.62)
          drop.y += stepY
          drop.x += drop.vx

          if (frameCounter % 2 === 0) {
            drop.trail.push({ x: drop.x, y: drop.y })
            if (drop.trail.length > 10) drop.trail.shift()
          }

          const list = isCoated ? coatedDust : uncoatedDust
          const pickupRadius = isCoated ? drop.r + 12 : drop.r + 2
          list.forEach((p) => {
            if (!p.picked) {
              const dist = Math.hypot(p.x - drop.x, p.y - drop.y)
              if (dist < pickupRadius && (isCoated || Math.random() < 0.14)) {
                p.picked = true
                drop.dustCarried += 1
              }
            }
          })

          if (drop.y < 148) {
            nextDroplets.push(drop)
          }
        })
        stateRef.current.droplets = nextDroplets

        // Draw tilted panel container
        const drawPanelLane = (yTop, title, subtitle, dustList, laneName, borderCol, angleBadge) => {
          ctx.save()
          // Subtle perspective tilt indicator along the glass surface
          const skewRad = ((curTilt - 10) / 35) * 0.045

          ctx.fillStyle = '#071526'
          ctx.strokeStyle = borderCol
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.roundRect(14, yTop, 592, 198, 16)
          ctx.fill()
          ctx.stroke()

          // Header strip inside lane
          ctx.fillStyle = '#e2e8f0'
          ctx.font = '600 11px sans-serif'
          ctx.fillText(title, 28, yTop + 22)
          ctx.fillStyle = '#94a3b8'
          ctx.font = '10px monospace'
          ctx.fillText(subtitle, 28, yTop + 37)

          // Active glass sheet area
          ctx.save()
          ctx.translate(22, yTop + 46)
          ctx.transform(1, skewRad, 0, 1, 0, 0)

          const glassGrad = ctx.createLinearGradient(0, 0, 576, 138)
          glassGrad.addColorStop(0, laneName === 'coated' ? '#0b253c' : '#0b1e33')
          glassGrad.addColorStop(1, '#071525')
          ctx.fillStyle = glassGrad
          ctx.strokeStyle = 'rgba(255,255,255,0.08)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.roundRect(0, 0, 576, 138, 10)
          ctx.fill()
          ctx.stroke()

          // Faint solar cell grid lines under glass
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)'
          for (let gx = 72; gx < 576; gx += 72) {
            ctx.beginPath()
            ctx.moveTo(gx, 0)
            ctx.lineTo(gx, 138)
            ctx.stroke()
          }
          for (let gy = 46; gy < 138; gy += 46) {
            ctx.beginPath()
            ctx.moveTo(0, gy)
            ctx.lineTo(576, gy)
            ctx.stroke()
          }

          // Dust particles
          dustList.forEach((d) => {
            if (d.picked) return
            ctx.fillStyle = `rgba(218, 180, 122, ${d.alpha})`
            ctx.beginPath()
            ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
            ctx.fill()
          })

          // Droplet trails (clean sweep vs smeared water film)
          stateRef.current.droplets.forEach((drop) => {
            if (drop.lane !== laneName || drop.trail.length < 2) return
            ctx.strokeStyle =
              laneName === 'coated' ? 'rgba(52, 211, 153, 0.18)' : 'rgba(56, 189, 248, 0.16)'
            ctx.lineWidth = laneName === 'coated' ? 3 : drop.r * 1.4
            ctx.lineCap = 'round'
            ctx.beginPath()
            drop.trail.forEach((pt, idx) => {
              if (idx === 0) ctx.moveTo(pt.x, pt.y)
              else ctx.lineTo(pt.x, pt.y)
            })
            ctx.stroke()
          })

          // Glossy droplets
          stateRef.current.droplets.forEach((drop) => {
            if (drop.lane !== laneName) return
            drawGlossyDroplet(ctx, drop.x, drop.y, drop.r, laneName === 'coated', drop.dustCarried, curAngle)
          })

          ctx.restore()

          // Contact angle cross-section badge
          drawContactAngleInset(
            ctx,
            498,
            yTop + 8,
            angleBadge,
            laneName === 'coated' ? 'rgba(52, 211, 153, 0.78)' : 'rgba(56, 189, 248, 0.55)',
          )

          ctx.restore()
        }

        drawPanelLane(
          10,
          'Superhydrophobic Lotus Coating (Simulated)',
          `Contact Angle ${curAngle}° · Tilt ${curTilt}° · Spherical Beading`,
          coatedDust,
          'coated',
          'rgba(16, 185, 129, 0.4)',
          curAngle,
        )

        drawPanelLane(
          228,
          'Uncoated Standard Glass (Simulated)',
          `Contact Angle 42° · Tilt ${curTilt}° · Hydrophilic Film`,
          uncoatedDust,
          'uncoated',
          'rgba(34, 211, 238, 0.2)',
          42,
        )

        const cRemain = Math.round((coatedDust.filter((d) => !d.picked).length / coatedDust.length) * 100)
        const uRemain = Math.round((uncoatedDust.filter((d) => !d.picked).length / uncoatedDust.length) * 100)
        setCoatedRemainingPct(cRemain)
        setUncoatedRemainingPct(uRemain)
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Bio-EL Biomimicry Lab"
        title="Lotus Effect Experiment"
        description="Interactive hydrodynamic simulation comparing superhydrophobic lotus-coated glass against uncoated glass as tilt angle and contact angle vary."
        pills={[
          { label: 'Live Physics Sandbox', tone: 'live' },
          { label: `Tilt ${tiltDeg}° · ${contactAngle}° (Sim)`, tone: 'sim' },
        ]}
        actions={
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={resetExperiment}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40"
            >
              Reset Dust Layer
            </button>
            <button
              type="button"
              onClick={releaseSpray}
              className="rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.25)] transition hover:brightness-110"
            >
              Release Water Droplets
            </button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Lotus Contact Angle"
          value={<><AnimatedNumber value={contactAngle} decimals={0} />°</>}
          accent="emerald"
          hint="Cassie-Baxter beading regime (Sim)"
        />
        <MetricTile
          label="Runoff Velocity"
          value={<><AnimatedNumber value={runoffVelocityCms} decimals={1} /> cm/s</>}
          accent="cyan"
          hint={`Driven by ${tiltDeg}° array tilt (Sim)`}
        />
        <MetricTile
          label="Coated Residual Dust"
          value={<><AnimatedNumber value={coatedRemainingPct} decimals={0} />%</>}
          accent="emerald"
          progress={coatedRemainingPct}
          hint="Remaining on lotus glass (Sim)"
        />
        <MetricTile
          label="Uncoated Residual Dust"
          value={<><AnimatedNumber value={uncoatedRemainingPct} decimals={0} />%</>}
          accent="amber"
          progress={uncoatedRemainingPct}
          hint="Remaining on standard glass (Sim)"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-emerald-300">Live Particle Runoff Sandbox</p>
              <h2 className="mt-0.5 text-lg font-semibold text-white">Droplet Dust Pickup Comparison</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoMist((v) => !v)}
                className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                  autoMist
                    ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200'
                    : 'border-white/15 bg-white/5 text-slate-300'
                }`}
              >
                {autoMist ? 'Continuous Mist: ON' : 'Continuous Mist: OFF'}
              </button>
              <SimBadge label="Simulated Physics" />
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={620}
            height={440}
            className="w-full rounded-2xl border border-white/10 bg-[#030a16]"
          />
        </GlassCard>

        <GlassCard className="flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-cyan-300">Lab Parameters</p>
                <h3 className="mt-0.5 text-lg font-semibold text-white">Surface &amp; Tilt Controls</h3>
              </div>
              <SimBadge label="Live" />
            </div>

            {/* Array Tilt Angle Slider */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">Array Tilt Angle (Sim)</span>
                <span className="font-mono text-sm font-semibold text-emerald-300">{tiltDeg}°</span>
              </div>
              <input
                type="range"
                min="10"
                max="45"
                value={tiltDeg}
                onChange={(e) => setTiltDeg(Number(e.target.value))}
                className="mt-2.5 w-full accent-emerald-400"
              />
              <p className="mt-1.5 text-[11px] text-slate-400">
                Steeper tilt increases gravity acceleration ({runoffVelocityCms} cm/s runoff).
              </p>
            </div>

            {/* Coating Contact Angle Slider */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">Lotus Contact Angle (Sim)</span>
                <span className="font-mono text-sm font-semibold text-cyan-300">{contactAngle}°</span>
              </div>
              <input
                type="range"
                min="110"
                max="165"
                value={contactAngle}
                onChange={(e) => setContactAngle(Number(e.target.value))}
                className="mt-2.5 w-full accent-cyan-400"
              />
              <p className="mt-1.5 text-[11px] text-slate-400">
                Higher angle keeps droplets spherical for stronger dust scavenging.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-300">Estimated Water Savings</p>
                <span className="font-mono text-sm font-bold text-white">~{waterSavingsPct}%</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Micro/nanoscale lotus roughness lets spherical droplets roll off and trap dust particles cleanly compared to 42° uncoated glass.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
