import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { useSimulation } from '../context/useSimulation'
import { PageHeader } from '../components/ui/PageHeader'
import { GlassCard } from '../components/ui/GlassCard'
import { SimBadge } from '../components/ui/SimBadge'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'

function createSolarCellTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 640
  const ctx = canvas.getContext('2d')

  // Deep monocrystalline silicon gradient
  const bg = ctx.createLinearGradient(0, 0, 512, 640)
  bg.addColorStop(0, '#0b2545')
  bg.addColorStop(0.5, '#10345e')
  bg.addColorStop(1, '#081d38')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 512, 640)

  const cols = 6
  const rows = 10
  const pad = 6
  const cellW = (512 - pad * (cols + 1)) / cols
  const cellH = (640 - pad * (rows + 1)) / rows

  // Draw silver backsheet lines
  ctx.fillStyle = '#cbd5e1'
  ctx.fillRect(0, 0, 512, 640)

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cellW + pad)
      const y = pad + r * (cellH + pad)

      const cellGrad = ctx.createLinearGradient(x, y, x + cellW, y + cellH)
      cellGrad.addColorStop(0, '#0d2e57')
      cellGrad.addColorStop(0.5, '#133e73')
      cellGrad.addColorStop(1, '#0a2342')
      ctx.fillStyle = cellGrad
      ctx.beginPath()
      ctx.roundRect(x, y, cellW, cellH, 4)
      ctx.fill()

      // Fine silver busbars across each wafer
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.32)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x + cellW * 0.33, y)
      ctx.lineTo(x + cellW * 0.33, y + cellH)
      ctx.moveTo(x + cellW * 0.66, y)
      ctx.lineTo(x + cellW * 0.66, y + cellH)
      ctx.stroke()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function createDustOverlayTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, 512, 512)

  // Realistic organic dust blotches + fine sand speckles
  for (let i = 0; i < 420; i++) {
    const x = ((i * 137 + 29) % 500) + 6
    const y = ((i * 211 + 53) % 500) + 6
    const r = 3 + (i % 16)
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, 'rgba(214, 178, 122, 0.55)')
    grad.addColorStop(0.6, 'rgba(194, 154, 102, 0.28)')
    grad.addColorStop(1, 'rgba(194, 154, 102, 0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // Fine granular grit
  for (let i = 0; i < 950; i++) {
    const x = (i * 97 + 17) % 512
    const y = (i * 173 + 41) % 512
    ctx.fillStyle = i % 2 === 0 ? 'rgba(226, 198, 148, 0.7)' : 'rgba(168, 132, 86, 0.65)'
    ctx.fillRect(x, y, 2, 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function SolarModule({ position, cellTexture, dustTexture, dustOpacity, faultHighlight, overheating }) {
  const w = 1.05
  const h = 0.05
  const d = 1.32
  const frameT = 0.035

  return (
    <group position={position}>
      {/* Silicon cell surface */}
      <mesh position={[0, 0.005, 0]} castShadow receiveShadow>
        <boxGeometry args={[w - frameT * 1.4, h, d - frameT * 1.4]} />
        <meshPhysicalMaterial
          map={cellTexture}
          clearcoat={0.9 - dustOpacity * 0.7}
          clearcoatRoughness={0.12 + dustOpacity * 0.5}
          roughness={0.22 + dustOpacity * 0.55}
          metalness={0.15}
          emissive={faultHighlight ? '#be123c' : overheating ? '#c2410c' : '#000000'}
          emissiveIntensity={faultHighlight ? 0.35 : overheating ? 0.22 : 0}
        />
      </mesh>

      {/* Dust particulate film overlay */}
      {dustOpacity > 0.02 && (
        <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w - frameT * 1.5, d - frameT * 1.5]} />
          <meshStandardMaterial
            map={dustTexture}
            transparent
            opacity={dustOpacity}
            roughness={0.95}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Anodized brushed aluminum frame rails */}
      <mesh position={[0, 0.008, -d / 2 + frameT / 2]} castShadow>
        <boxGeometry args={[w, h + 0.014, frameT]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.008, d / 2 - frameT / 2]} castShadow>
        <boxGeometry args={[w, h + 0.014, frameT]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.25} />
      </mesh>
      <mesh position={[-w / 2 + frameT / 2, 0.008, 0]} castShadow>
        <boxGeometry args={[frameT, h + 0.014, d]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.25} />
      </mesh>
      <mesh position={[w / 2 - frameT / 2, 0.008, 0]} castShadow>
        <boxGeometry args={[frameT, h + 0.014, d]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.25} />
      </mesh>
    </group>
  )
}

function SprayManifoldAndDroplets({ active }) {
  const railRef = useRef()
  const dropletsRef = useRef()

  useFrame(({ clock }, delta) => {
    if (railRef.current) {
      const targetZ = active ? Math.sin(clock.getElapsedTime() * 2.4) * 1.15 : -1.42
      railRef.current.position.z += (targetZ - railRef.current.position.z) * 0.1
    }

    if (dropletsRef.current && active && railRef.current) {
      const railZ = railRef.current.position.z
      dropletsRef.current.children.forEach((drop, idx) => {
        drop.position.y -= delta * (1.7 + (idx % 4) * 0.3)
        drop.position.z += delta * 0.35
        if (drop.position.y < 0.04) {
          drop.position.y = 0.38 + (idx % 3) * 0.05
          drop.position.z = railZ + ((idx % 5) - 2) * 0.04
        }
      })
    }
  })

  return (
    <group>
      {/* Sleek horizontal anodized spray bar above the array */}
      <group ref={railRef} position={[0, 0.24, -1.42]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 3.45, 16]} />
          <meshStandardMaterial
            color={active ? '#0284c7' : '#64748b'}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        {/* 6 brass/cyan micro-nozzles along the spray bar */}
        {[-1.3, -0.78, -0.26, 0.26, 0.78, 1.3].map((nx) => (
          <mesh key={nx} position={[nx, -0.025, 0]}>
            <cylinderGeometry args={[0.014, 0.02, 0.04, 10]} />
            <meshStandardMaterial color={active ? '#22d3ee' : '#475569'} metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Water spray droplets */}
      {active && (
        <group ref={dropletsRef}>
          {Array.from({ length: 42 }).map((_, i) => (
            <mesh
              key={i}
              position={[((i % 14) - 6.5) * 0.24, 0.15 + (i % 3) * 0.08, -1.2]}
            >
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshStandardMaterial color="#0ea5e9" emissive="#38bdf8" emissiveIntensity={0.45} transparent opacity={0.85} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}

function FloatingDustMotes({ dustPct }) {
  const motesRef = useRef()
  const count = Math.min(36, Math.round(dustPct * 1.2))

  useFrame(({ clock }) => {
    if (!motesRef.current) return
    const t = clock.getElapsedTime()
    motesRef.current.children.forEach((m, idx) => {
      m.position.y = 0.16 + Math.abs(Math.sin(t * 0.9 + idx)) * 0.22
    })
  })

  if (count < 4) return null

  return (
    <group ref={motesRef}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={i}
          position={[(((i * 53 + 11) % 100) / 100 - 0.5) * 3.1, 0.2, (((i * 79 + 23) % 100) / 100 - 0.5) * 2.5]}
        >
          <sphereGeometry args={[0.018, 6, 6]} />
          <meshStandardMaterial color="#c89d66" roughness={0.95} transparent opacity={0.75} />
        </mesh>
      ))}
    </group>
  )
}

function SolarArrayAssembly({ dustPct, spraying, overheating, faultActive }) {
  const cellTexture = useMemo(() => createSolarCellTexture(), [])
  const dustTexture = useMemo(() => createDustOverlayTexture(), [])
  const dustOpacity = Math.min(0.92, (dustPct / 32) * 0.92)

  return (
    <group position={[0, 0.18, 0]}>
      {/* Tilted rack plane */}
      <group rotation={[0.38, 0, 0]}>
        {/* Aluminum mounting cross-rails underneath */}
        <mesh position={[0, -0.055, -0.72]} castShadow>
          <boxGeometry args={[3.4, 0.045, 0.06]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.32} />
        </mesh>
        <mesh position={[0, -0.055, 0.72]} castShadow>
          <boxGeometry args={[3.4, 0.045, 0.06]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.32} />
        </mesh>

        {/* 6 PV Modules (3 columns x 2 rows) */}
        {[-1.12, 0, 1.12].map((x, colIdx) =>
          [-0.7, 0.7].map((z, rowIdx) => (
            <SolarModule
              key={`${x}-${z}`}
              position={[x, 0, z]}
              cellTexture={cellTexture}
              dustTexture={dustTexture}
              dustOpacity={dustOpacity}
              overheating={overheating}
              faultHighlight={faultActive && colIdx === 2 && rowIdx === 1}
            />
          )),
        )}

        <SprayManifoldAndDroplets active={spraying} />
        <FloatingDustMotes dustPct={dustPct} />
      </group>

      {/* Support pedestals anchored to the light architectural plinth */}
      {[-1.25, 0, 1.25].map((px) => (
        <group key={px}>
          <mesh position={[px, -0.26, -0.58]} castShadow>
            <boxGeometry args={[0.07, 0.68, 0.07]} />
            <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[px, -0.48, 0.58]} castShadow>
            <boxGeometry args={[0.07, 0.25, 0.07]} />
            <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function SolarPanel3D() {
  const { telemetry, cleaningStatus, triggerCleaning, selectScenario } = useSimulation()
  const isSpraying = cleaningStatus === 'Spraying' || cleaningStatus === 'Rinsing' || cleaningStatus === 'Arming'
  const lightIntensity = Math.max(0.85, (telemetry.irradianceWm2 / 900) * 1.8)
  const overheating = telemetry.panelTempC >= 56
  const faultActive = telemetry.faultLossPct > 0

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Spatial Digital Twin · SG-ARRAY-01"
        title="3D Solar Array Twin"
        description="High-contrast interactive Three.js solar array showing realistic silicon cells, dust film buildup, thermal/fault highlights, and sweeping hydro-wash droplets."
        pills={[
          { label: 'React Three Fiber', tone: 'sim' },
          { label: `Dust ${telemetry.dustCoveragePct}% (Sim)`, tone: telemetry.dustCoveragePct > 15 ? 'warn' : 'live' },
        ]}
        actions={
          <button
            type="button"
            disabled={isSpraying}
            onClick={() => triggerCleaning('3D Twin Spray Trigger')}
            className="rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.25)] transition hover:brightness-110 disabled:opacity-60"
          >
            {isSpraying ? `Spraying (${cleaningStatus})…` : 'Simulate Spray on 3D Array'}
          </button>
        }
      />

      <div className="grid gap-5 xl:grid-cols-4">
        {/* Bright Daylight Studio 3D Viewport for crystal-clear visibility */}
        <GlassCard className="relative h-[480px] overflow-hidden p-0 sm:h-[560px] xl:col-span-3">
          <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-wrap gap-2">
            <span className="rounded-full border border-slate-900/15 bg-slate-900/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-300 backdrop-blur">
              Daylight Studio Twin · Simulated
            </span>
            <span className="rounded-full border border-slate-900/15 bg-white/85 px-3 py-1 font-mono text-[10px] text-slate-700 shadow-xs backdrop-blur">
              Drag to orbit · Scroll to zoom
            </span>
          </div>

          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center bg-[#eaf2fa] text-sm text-slate-600">
                Loading 3D Solar Array…
              </div>
            }
          >
            <Canvas camera={{ position: [3.8, 2.5, 4.4], fov: 40 }} shadows>
              <color attach="background" args={['#eaf2fa']} />
              <fog attach="fog" args={['#eaf2fa', 10, 22]} />
              <ambientLight intensity={0.85} />
              <hemisphereLight args={['#ffffff', '#cbd5e1', 0.7]} />
              <directionalLight position={[5, 8, 5]} intensity={lightIntensity} color="#fffbeb" castShadow />
              <directionalLight position={[-4, 5, -3]} intensity={0.65} color="#bae6fd" />

              {/* Clean light architectural rooftop pad */}
              <mesh position={[0, -0.61, 0]} receiveShadow>
                <cylinderGeometry args={[4.4, 4.6, 0.08, 48]} />
                <meshStandardMaterial color="#dce6f2" roughness={0.85} metalness={0.05} />
              </mesh>

              <SolarArrayAssembly
                dustPct={telemetry.dustCoveragePct}
                spraying={isSpraying}
                overheating={overheating}
                faultActive={faultActive}
              />

              <ContactShadows position={[0, -0.56, 0]} opacity={0.34} scale={9} blur={2.2} far={4} />
              <OrbitControls enablePan={false} minDistance={2.8} maxDistance={8.5} maxPolarAngle={Math.PI / 2.08} />
            </Canvas>
          </Suspense>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-300">Twin Telemetry</p>
              <SimBadge label="Simulated" />
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-slate-400">Actual / Expected Power (Sim)</p>
                <p className="mt-1 font-mono text-lg font-semibold text-emerald-300">
                  <AnimatedNumber value={telemetry.actualPowerW} decimals={1} /> W{' '}
                  <span className="text-xs text-slate-400">/ {telemetry.expectedPowerW} W</span>
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-slate-400">Surface Soiling Layer (Sim)</p>
                <p className="mt-1 font-mono text-lg font-semibold text-amber-300">
                  <AnimatedNumber value={telemetry.dustCoveragePct} decimals={1} />%
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-slate-400">Irradiance &amp; Cell Temp (Sim)</p>
                <p className="mt-1 font-mono text-sm font-semibold text-cyan-300">
                  {telemetry.irradianceWm2} W/m² · {telemetry.panelTempC} °C
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-slate-400">Nozzle Loop State (Sim)</p>
                <p className="mt-1 font-mono text-sm font-semibold text-white">{cleaningStatus}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-white/10 pt-4">
            <p className="text-xs font-medium text-slate-400">Quick Visual Scenarios</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => selectScenario('heavy_soiling')}
                className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-2.5 py-2 text-xs font-medium text-amber-200 transition hover:bg-amber-400/20"
              >
                Heavy Dust
              </button>
              <button
                type="button"
                onClick={() => selectScenario('optimal')}
                className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-400/20"
              >
                Clean Sky
              </button>
              <button
                type="button"
                onClick={() => selectScenario('thermal_derating')}
                className="rounded-xl border border-orange-400/25 bg-orange-400/10 px-2.5 py-2 text-xs font-medium text-orange-200 transition hover:bg-orange-400/20"
              >
                Overheating
              </button>
              <button
                type="button"
                onClick={() => selectScenario('fault_shading')}
                className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-2.5 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-400/20"
              >
                String Fault
              </button>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
