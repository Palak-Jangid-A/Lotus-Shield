import { useMemo, useRef, useState } from 'react'
import { useSimulation } from '../context/useSimulation'
import { GlassCard } from '../components/ui/GlassCard'
import { MetricTile } from '../components/ui/MetricTile'
import { PageHeader } from '../components/ui/PageHeader'
import { SimBadge } from '../components/ui/SimBadge'

export default function DustDetection() {
  const {
    telemetry,
    lastInspection,
    inspecting,
    inspectionError,
    backendConnected,
    runVirtualInspection,
    triggerCleaning,
  } = useSimulation()
  const [showOverlay, setShowOverlay] = useState(true)
  const [uploadedPreview, setUploadedPreview] = useState(null)
  const [uploadedFileName, setUploadedFileName] = useState(null)
  const fileInputRef = useRef(null)

  // Deterministic fallback dust spots when backend is offline / no raster image returned yet
  const dustSpots = useMemo(() => {
    const count = Math.min(90, Math.max(4, Math.round(telemetry.dustCoveragePct * 2.6)))
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: ((i * 37 + 13) % 92) + 4,
      y: ((i * 53 + 19) % 86) + 7,
      r: 3 + (i % 4) * 2.2,
    }))
  }, [telemetry.dustCoveragePct])

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploadedFileName(file.name)
    const objectUrl = URL.createObjectURL(file)
    setUploadedPreview(objectUrl)
    await runVirtualInspection(file, null, 'Uploaded Image OpenCV Scan')
    event.target.value = ''
  }

  const handleGenerateSampleAndUpload = async (presetDust) => {
    // Generate a real PNG raster image in-browser and send it as an actual File upload to OpenCV
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 360
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#0c2340'
    ctx.fillRect(0, 0, 640, 360)
    ctx.strokeStyle = '#335c81'
    ctx.lineWidth = 2
    for (let x = 0; x < 640; x += 80) {
      ctx.strokeRect(x, 0, 80, 360)
    }
    for (let y = 0; y < 360; y += 72) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(640, y)
      ctx.stroke()
    }
    const count = Math.round(presetDust * 6)
    for (let i = 0; i < count; i++) {
      const cx = ((i * 89 + 31) % 600) + 20
      const cy = ((i * 53 + 19) % 320) + 20
      const r = 4 + (i % 9)
      ctx.fillStyle = 'rgba(218, 184, 132, 0.85)'
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fill()
    }
    canvas.toBlob(async (blob) => {
      if (!blob) return
      const sampleFile = new File([blob], `sample-panel-${presetDust}pct.png`, { type: 'image/png' })
      setUploadedFileName(sampleFile.name)
      setUploadedPreview(URL.createObjectURL(sampleFile))
      await runVirtualInspection(sampleFile, null, 'Sample Panel OpenCV Scan')
    }, 'image/png')
  }

  const displayImage = showOverlay
    ? lastInspection.annotatedImage || lastInspection.originalImage || uploadedPreview
    : lastInspection.originalImage || uploadedPreview

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Virtual Vision · OpenCV Pipeline"
        title="Dust Detection"
        description="Upload any real solar panel image or capture a virtual camera frame for OpenCV HSV/LAB segmentation and contour dust scoring."
        pills={[
          { label: lastInspection.engine || 'OpenCV Pipeline', tone: backendConnected ? 'live' : 'sim' },
          {
            label: lastInspection.dustDetected ? 'Particulates Detected' : 'Surface Clear',
            tone: lastInspection.dustDetected ? 'warn' : 'live',
          },
        ]}
        actions={
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={inspecting}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full border border-emerald-400/40 bg-emerald-400/15 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/25 disabled:opacity-60"
            >
              Upload Panel Image (OpenCV)
            </button>
            <button
              type="button"
              disabled={inspecting}
              onClick={() => runVirtualInspection(null, null, 'Virtual Camera Inspection')}
              className="rounded-full border border-cyan-400/35 bg-cyan-400/15 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/25 disabled:opacity-60"
            >
              {inspecting ? 'Analyzing…' : 'Capture Virtual Frame'}
            </button>
            <button
              type="button"
              onClick={() => triggerCleaning('Post-Inspection Wash')}
              className="rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110"
            >
              Wash Detected Dust
            </button>
          </div>
        }
      />

      {inspectionError && (
        <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
          {inspectionError} Start the Flask backend (`python app.py`) to run real OpenCV segmentation on uploaded files.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Dust Coverage"
          value={`${telemetry.dustCoveragePct}%`}
          accent={telemetry.dustCoveragePct >= 15 ? 'rose' : telemetry.dustCoveragePct >= 7 ? 'amber' : 'emerald'}
          progress={Math.min(100, telemetry.dustCoveragePct * 2.5)}
          hint={`Source: ${lastInspection.source || 'virtual-camera'} (Sim)`}
        />
        <MetricTile
          label="Detected Regions"
          value={lastInspection.particleCountEstimate}
          accent="cyan"
          hint="OpenCV contour count (Simulated)"
        />
        <MetricTile
          label="Vision Confidence"
          value={`${lastInspection.confidencePct}%`}
          accent="emerald"
          hint={`${lastInspection.engine || 'OpenCV'} score (Simulated)`}
        />
        <MetricTile
          label="Soiling Power Loss"
          value={`-${telemetry.soilingLossW}`}
          unit="W"
          accent="amber"
          hint="Estimated attenuation (Simulated)"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300">
                  OpenCV Inspection Viewport
                </p>
                <SimBadge label={lastInspection.annotatedImage ? 'OpenCV Raster Output' : 'Simulated Frame'} />
              </div>
              <h2 className="mt-1 text-base font-semibold text-white">
                {uploadedFileName ? `Analyzed: ${uploadedFileName}` : 'SG-CAM-01 Surface Segmentation'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleGenerateSampleAndUpload(26)}
                className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 font-mono text-[10px] text-amber-200 transition hover:bg-amber-400/20"
              >
                Test Dusty PNG
              </button>
              <button
                type="button"
                onClick={() => handleGenerateSampleAndUpload(2)}
                className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 font-mono text-[10px] text-emerald-200 transition hover:bg-emerald-400/20"
              >
                Test Clean PNG
              </button>
              <button
                type="button"
                onClick={() => setShowOverlay((v) => !v)}
                className={`rounded-lg border px-3 py-1 font-mono text-[11px] transition ${
                  showOverlay
                    ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200'
                    : 'border-white/15 bg-white/5 text-slate-300'
                }`}
              >
                {showOverlay ? 'OpenCV Mask: ON' : 'OpenCV Mask: OFF'}
              </button>
            </div>
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-cyan-400/20 bg-[#04101f]">
            {displayImage ? (
              <img
                src={displayImage}
                alt="Solar panel OpenCV inspection"
                className="h-full w-full object-contain"
              />
            ) : (
              <svg viewBox="0 0 800 450" className="h-full w-full">
                <defs>
                  <pattern id="pvGrid" width="80" height="75" patternUnits="userSpaceOnUse">
                    <rect width="78" height="73" x="1" y="1" fill="#07223a" stroke="#1e3a5f" strokeWidth="1.5" rx="3" />
                    <line x1="40" y1="0" x2="40" y2="75" stroke="#0f3454" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="800" height="450" fill="url(#pvGrid)" />
                {dustSpots.map((spot) => {
                  const cx = (spot.x / 100) * 800
                  const cy = (spot.y / 100) * 450
                  return (
                    <g key={spot.id}>
                      <circle cx={cx} cy={cy} r={spot.r} fill="rgba(217, 179, 120, 0.55)" />
                      {showOverlay && (
                        <rect
                          x={cx - spot.r - 4}
                          y={cy - spot.r - 4}
                          width={(spot.r + 4) * 2}
                          height={(spot.r + 4) * 2}
                          rx="3"
                          fill="none"
                          stroke="#22d3ee"
                          strokeWidth="1.2"
                          strokeDasharray="3 2"
                        />
                      )}
                    </g>
                  )
                })}
              </svg>
            )}

            <div className="absolute bottom-3 left-3 rounded-lg border border-cyan-400/25 bg-slate-950/85 px-3 py-1.5 font-mono text-[11px] text-cyan-200 backdrop-blur">
              Last Scan: {lastInspection.inspectedAt} · Coverage {telemetry.dustCoveragePct}% (Simulated)
            </div>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
                Inspection Summary
              </p>
              <SimBadge label="Simulated" />
            </div>
            <h3 className="mt-2 text-lg font-semibold text-white">
              Severity: <span className="uppercase text-cyan-300">{lastInspection.severity}</span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{lastInspection.recommendation}</p>

            <div className="mt-5 space-y-2.5 text-xs">
              <div className="flex justify-between rounded-xl border border-white/10 bg-slate-900/45 px-3 py-2.5">
                <span className="text-slate-400">CV Engine</span>
                <span className="font-mono text-cyan-200">{lastInspection.engine || 'OpenCV'}</span>
              </div>
              <div className="flex justify-between rounded-xl border border-white/10 bg-slate-900/45 px-3 py-2.5">
                <span className="text-slate-400">Threshold Policy</span>
                <span className="font-mono text-white">&ge; 15.0% Dust (Sim)</span>
              </div>
              <div className="flex justify-between rounded-xl border border-white/10 bg-slate-900/45 px-3 py-2.5">
                <span className="text-slate-400">Surface Classification</span>
                <span className="font-mono text-emerald-300">{telemetry.surfaceCondition}</span>
              </div>
              <div className="flex justify-between rounded-xl border border-white/10 bg-slate-900/45 px-3 py-2.5">
                <span className="text-slate-400">Expected Gain on Wash</span>
                <span className="font-mono text-cyan-300">+{telemetry.soilingLossW} W (Sim)</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/5 p-3 text-xs text-slate-400">
            Upload any `.png`, `.jpg`, or `.webp` solar panel image or click &ldquo;Test Dusty PNG&rdquo; to run real Flask OpenCV segmentation.
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
