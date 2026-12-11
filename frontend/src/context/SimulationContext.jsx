import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api/client'
import {
  INITIAL_ALERTS,
  INITIAL_CLEANING_HISTORY,
  SCENARIOS,
  SimulationContext,
  buildInitialHistory,
  clamp,
  computeTelemetryTick,
  formatShortTime,
  formatTime,
} from './simulationEngine'

export function SimulationProvider({ children }) {
  const [scenario, setScenarioState] = useState('optimal')
  const [dustCoveragePct, setDustCoveragePct] = useState(2.4)
  const [cleaningStatus, setCleaningStatus] = useState('Standby')
  const [cleaningProgress, setCleaningProgress] = useState(0)
  const [autoCleanThreshold, setAutoCleanThreshold] = useState(18)
  const [autoCleanEnabled, setAutoCleanEnabled] = useState(false)
  const [liveStreaming, setLiveStreaming] = useState(true)
  const [backendConnected, setBackendConnected] = useState(false)
  const [inspecting, setInspecting] = useState(false)
  const [inspectionError, setInspectionError] = useState(null)
  const [tickIndex, setTickIndex] = useState(21)

  const [telemetry, setTelemetry] = useState(() => computeTelemetryTick('optimal', 2.4, 20, 'Standby'))
  const [series, setSeries] = useState(() => buildInitialHistory('optimal', 2.4))
  const [alerts, setAlerts] = useState(INITIAL_ALERTS)
  const [cleaningHistory, setCleaningHistory] = useState(INITIAL_CLEANING_HISTORY)
  const [lastInspection, setLastInspection] = useState({
    engine: 'OpenCV Ready',
    source: 'virtual-camera-frame',
    dustDetected: false,
    coveragePct: 2.4,
    severity: 'low',
    particleCountEstimate: 18,
    confidencePct: 96.4,
    recommendation: 'Surface clear; nominal transmittance',
    originalImage: null,
    annotatedImage: null,
    inspectedAt: formatTime(),
  })

  const cleaningTimerRef = useRef([])

  const clearCleaningTimers = useCallback(() => {
    cleaningTimerRef.current.forEach((id) => clearTimeout(id))
    cleaningTimerRef.current = []
  }, [])

  // Probe Flask API health periodically
  useEffect(() => {
    let active = true
    const checkHealth = () => {
      api
        .health()
        .then((res) => {
          if (active) setBackendConnected(Boolean(res?.ok))
        })
        .catch(() => {
          if (active) setBackendConnected(false)
        })
    }
    checkHealth()
    const id = setInterval(checkHealth, 6000)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [])

  const pushAlert = useCallback((severity, title, detail) => {
    setAlerts((prev) => [
      {
        id: `ALT-${Math.floor(300 + Math.random() * 699)}`,
        severity,
        title,
        detail,
        timestamp: formatShortTime(),
      },
      ...prev.slice(0, 11),
    ])
  }, [])

  const runVirtualInspection = useCallback(
    async (fileArg = null, explicitDustPct = null, label = 'Inspection') => {
      const file = fileArg instanceof File || fileArg instanceof Blob ? fileArg : null
      setInspecting(true)
      setInspectionError(null)
      const targetDust = Number((explicitDustPct ?? dustCoveragePct).toFixed(1))

      try {
        const result = await api.inspect(file || targetDust)
        setBackendConnected(true)
        const normalized = {
          ...result,
          inspectedAt: formatTime(),
        }
        setLastInspection(normalized)

        // When user uploads an actual image, update simulation dust coverage to match OpenCV measurement
        if (file) {
          setDustCoveragePct(result.coveragePct)
          const snap = computeTelemetryTick(scenario, result.coveragePct, tickIndex + 1, cleaningStatus)
          setTelemetry(snap)
          setSeries((prev) => [
            ...prev.slice(-23),
            {
              time: formatTime(),
              expectedW: snap.expectedPowerW,
              actualW: snap.actualPowerW,
              irradianceWm2: snap.irradianceWm2,
              performancePct: snap.performancePct,
              dustPct: snap.dustCoveragePct,
              tempC: snap.panelTempC,
            },
          ])
        }

        pushAlert(
          result.dustDetected ? 'warning' : 'resolved',
          `${label}: ${result.engine} scan complete`,
          `Detected ${result.coveragePct}% dust (${result.particleCountEstimate} regions, ${result.confidencePct}% confidence).`,
        )
        return normalized
      } catch (err) {
        const fallback = {
          engine: 'Local Fallback (Backend Offline)',
          source: file ? file.name : 'virtual-camera-frame',
          dustDetected: targetDust >= 5.0,
          coveragePct: targetDust,
          severity: targetDust >= 18 ? 'high' : targetDust >= 7 ? 'moderate' : 'low',
          particleCountEstimate: Math.round(targetDust * 42),
          confidencePct: Number((96.4 - Math.min(4, targetDust * 0.08)).toFixed(1)),
          recommendation:
            targetDust >= 18
              ? 'Heavy soiling — trigger hydro-spray cycle'
              : targetDust >= 7
                ? 'Moderate dust film — schedule wash'
                : 'Surface clear; nominal transmittance',
          originalImage: null,
          annotatedImage: null,
          inspectedAt: formatTime(),
        }
        if (file) {
          setInspectionError(err.message || 'Flask backend offline — could not run OpenCV on uploaded file.')
        }
        setLastInspection(fallback)
        pushAlert(
          fallback.dustDetected ? 'warning' : 'info',
          `${label} complete (local sim)`,
          `Reported ${targetDust}% simulated dust coverage.`,
        )
        return fallback
      } finally {
        setInspecting(false)
      }
    },
    [cleaningStatus, dustCoveragePct, pushAlert, scenario, tickIndex],
  )

  const triggerCleaning = useCallback(
    (triggerReason = 'Manual Control Centre Trigger', overrideDust = null) => {
      if (cleaningStatus === 'Arming' || cleaningStatus === 'Spraying' || cleaningStatus === 'Rinsing') {
        return
      }
      clearCleaningTimers()
      const dustBefore = Number((overrideDust ?? dustCoveragePct).toFixed(1))
      const dustAfter = Number(Math.max(1.2, dustBefore * 0.14).toFixed(1))
      const preSnap = computeTelemetryTick(scenario, dustBefore, tickIndex, 'Standby')

      setCleaningStatus('Arming')
      setCleaningProgress(15)
      pushAlert('info', 'Hydro-spray cycle initiated', `${triggerReason} — pre-wash simulated dust: ${dustBefore}%.`)

      const t1 = setTimeout(() => {
        setCleaningStatus('Spraying')
        setCleaningProgress(50)
        setDustCoveragePct(Number(((dustBefore + dustAfter) / 2).toFixed(1)))
      }, 1000)

      const t2 = setTimeout(() => {
        setCleaningStatus('Rinsing')
        setCleaningProgress(82)
        setDustCoveragePct(dustAfter)
      }, 2200)

      const t3 = setTimeout(() => {
        setCleaningStatus('Completed')
        setCleaningProgress(100)
        setDustCoveragePct(dustAfter)

        const postSnap = computeTelemetryTick(scenario, dustAfter, tickIndex + 2, 'Completed')
        setTelemetry(postSnap)
        setSeries((prev) => [
          ...prev.slice(-23),
          {
            time: formatTime(),
            expectedW: postSnap.expectedPowerW,
            actualW: postSnap.actualPowerW,
            irradianceWm2: postSnap.irradianceWm2,
            performancePct: postSnap.performancePct,
            dustPct: postSnap.dustCoveragePct,
            tempC: postSnap.panelTempC,
          },
        ])

        const recoveredW = Number(Math.max(0, postSnap.actualPowerW - preSnap.actualPowerW).toFixed(1))
        const waterUsedL = Number((0.28 + dustBefore * 0.012).toFixed(2))

        setCleaningHistory((prev) => [
          {
            id: `CLN-${105 + prev.length}`,
            timestamp: formatShortTime(),
            trigger: triggerReason,
            dustBeforePct: dustBefore,
            dustAfterPct: dustAfter,
            powerRecoveredW: recoveredW,
            waterUsedL,
            durationSec: 16,
            status: 'Completed',
          },
          ...prev.slice(0, 9),
        ])

        api.triggerCleaning().catch(() => {})

        // Step 5: Automatic second inspection verifying dust removal
        runVirtualInspection(null, dustAfter, 'Second Inspection')

        // Step 7 & 8: If dust is removed but performance remains low, alert for alternative faults
        if (postSnap.performancePct < 82) {
          pushAlert(
            'critical',
            'Post-wash residual power deficit detected',
            `Dust cleared to ${dustAfter}%, yet performance remains at ${postSnap.performancePct}% (Sim). Check Fault Diagnosis for non-dust causes.`,
          )
        } else {
          pushAlert(
            'resolved',
            'Power recovered after wash & 2nd inspection',
            `Dust ${dustBefore}% → ${dustAfter}% (Sim); output restored to ${postSnap.actualPowerW} W (+${recoveredW} W).`,
          )
        }
      }, 3400)

      const t4 = setTimeout(() => {
        setCleaningStatus('Standby')
        setCleaningProgress(0)
      }, 6500)

      cleaningTimerRef.current = [t1, t2, t3, t4]
    },
    [cleaningStatus, clearCleaningTimers, dustCoveragePct, pushAlert, runVirtualInspection, scenario, tickIndex],
  )

  // Live simulation tick every 2 seconds
  useEffect(() => {
    if (!liveStreaming) return undefined
    const interval = setInterval(() => {
      setTickIndex((prev) => {
        const nextTick = prev + 1
        setDustCoveragePct((currentDust) => {
          const drift =
            cleaningStatus === 'Standby' || cleaningStatus === 'Completed'
              ? scenario === 'heavy_soiling'
                ? 0.08
                : scenario === 'light_dust'
                  ? 0.04
                  : 0.01
              : 0
          const updatedDust = Number(clamp(currentDust + drift, 1.0, 45.0).toFixed(1))
          const snap = computeTelemetryTick(scenario, updatedDust, nextTick, cleaningStatus)
          setTelemetry(snap)
          setSeries((prevSeries) => [
            ...prevSeries.slice(-23),
            {
              time: formatTime(),
              expectedW: snap.expectedPowerW,
              actualW: snap.actualPowerW,
              irradianceWm2: snap.irradianceWm2,
              performancePct: snap.performancePct,
              dustPct: snap.dustCoveragePct,
              tempC: snap.panelTempC,
            },
          ])
          if (
            autoCleanEnabled &&
            updatedDust >= autoCleanThreshold &&
            (cleaningStatus === 'Standby' || cleaningStatus === 'Completed')
          ) {
            setTimeout(() => triggerCleaning(`Auto Threshold (≥${autoCleanThreshold}%)`, updatedDust), 0)
          }
          return updatedDust
        })
        return nextTick
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [autoCleanEnabled, autoCleanThreshold, cleaningStatus, liveStreaming, scenario, triggerCleaning])

  const selectScenario = useCallback(
    (nextScenario) => {
      const profile = SCENARIOS.find((s) => s.id === nextScenario)
      if (!profile) return
      clearCleaningTimers()
      setScenarioState(nextScenario)
      setDustCoveragePct(profile.dustBase)
      setCleaningStatus('Standby')
      setCleaningProgress(0)

      const snap = computeTelemetryTick(nextScenario, profile.dustBase, tickIndex + 1, 'Standby')
      setTelemetry(snap)
      setSeries((prev) => [
        ...prev.slice(-23),
        {
          time: formatTime(),
          expectedW: snap.expectedPowerW,
          actualW: snap.actualPowerW,
          irradianceWm2: snap.irradianceWm2,
          performancePct: snap.performancePct,
          dustPct: snap.dustCoveragePct,
          tempC: snap.panelTempC,
        },
      ])

      const sev =
        profile.status === 'Optimal'
          ? 'info'
          : profile.status === 'Degraded' || profile.status === 'Fault Watch' || profile.status === 'Thermal Alert'
            ? 'critical'
            : 'warning'
      pushAlert(
        sev,
        `Scenario active: ${profile.label}`,
        `${profile.description} (Simulated dust ${profile.dustBase}%, irradiance ${profile.irradianceBase} W/m²)`,
      )

      api.setScenario(nextScenario).catch(() => {})
    },
    [clearCleaningTimers, pushAlert, tickIndex],
  )

  const acknowledgeAlerts = useCallback(() => {
    setAlerts([])
  }, [])

  useEffect(() => () => clearCleaningTimers(), [clearCleaningTimers])

  const value = useMemo(
    () => ({
      scenario,
      scenarios: SCENARIOS,
      telemetry,
      series,
      alerts,
      cleaningHistory,
      cleaningStatus,
      cleaningProgress,
      autoCleanThreshold,
      setAutoCleanThreshold,
      autoCleanEnabled,
      setAutoCleanEnabled,
      liveStreaming,
      setLiveStreaming,
      backendConnected,
      inspecting,
      inspectionError,
      lastInspection,
      selectScenario,
      triggerCleaning,
      runVirtualInspection,
      acknowledgeAlerts,
    }),
    [
      acknowledgeAlerts,
      alerts,
      autoCleanEnabled,
      autoCleanThreshold,
      backendConnected,
      cleaningHistory,
      cleaningProgress,
      cleaningStatus,
      inspecting,
      inspectionError,
      lastInspection,
      liveStreaming,
      runVirtualInspection,
      scenario,
      selectScenario,
      series,
      telemetry,
      triggerCleaning,
    ],
  )

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>
}
