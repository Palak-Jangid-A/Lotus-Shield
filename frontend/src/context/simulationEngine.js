import { createContext } from 'react'

export const SimulationContext = createContext(null)

export const RATED_POWER_W = 450

export const SCENARIOS = [
  {
    id: 'optimal',
    label: 'Optimal Clear Sky',
    shortLabel: 'Optimal',
    description: 'High solar irradiance, clean glass surface, peak conversion efficiency.',
    irradianceBase: 945,
    tempBase: 38.4,
    dustBase: 2.4,
    shadingLossPct: 0,
    faultLossPct: 0,
    status: 'Optimal',
  },
  {
    id: 'light_dust',
    label: 'Light Dust Buildup',
    shortLabel: 'Light Dust',
    description: 'Fine particulate layer accumulating; approaching auto-wash threshold.',
    irradianceBase: 910,
    tempBase: 41.2,
    dustBase: 11.8,
    shadingLossPct: 0,
    faultLossPct: 0,
    status: 'Watch',
  },
  {
    id: 'heavy_soiling',
    label: 'Heavy Soiling Event',
    shortLabel: 'Heavy Soiling',
    description: 'Dense dust deposition causing notable output drop; cleaning recommended.',
    irradianceBase: 930,
    tempBase: 44.5,
    dustBase: 28.6,
    shadingLossPct: 0,
    faultLossPct: 0,
    status: 'Degraded',
  },
  {
    id: 'cloud_transient',
    label: 'Low Sunlight (Cloud Cover)',
    shortLabel: 'Low Sunlight',
    description: 'Low solar irradiance (~340 W/m²); expected & actual power drop proportionately.',
    irradianceBase: 340,
    tempBase: 27.2,
    dustBase: 3.5,
    shadingLossPct: 0,
    faultLossPct: 0,
    status: 'Low Irradiance',
  },
  {
    id: 'thermal_derating',
    label: 'Overheating (High Thermal Load)',
    shortLabel: 'Overheating',
    description: 'Elevated cell temperature (64.5°C) causing voltage sag and thermal derating.',
    irradianceBase: 1030,
    tempBase: 64.5,
    dustBase: 4.2,
    shadingLossPct: 0,
    faultLossPct: 0,
    status: 'Thermal Alert',
  },
  {
    id: 'fault_shading',
    label: 'Post-Clean Residual Fault',
    shortLabel: 'Post-Clean Fault',
    description: 'Dust cleared (2.1%), yet power stays low — triggers non-dust fault diagnosis.',
    irradianceBase: 920,
    tempBase: 55.2,
    dustBase: 2.1,
    shadingLossPct: 9,
    faultLossPct: 21,
    status: 'Fault Watch',
  },
]

export function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
}

export function formatShortTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}

export function computeTelemetryTick(scenarioId, dustCoveragePct, tickIndex, cleaningPhase) {
  const profile = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[1]
  const wave = Math.sin(tickIndex * 0.45) * 14 + Math.cos(tickIndex * 0.23) * 8
  const irrJitter = scenarioId === 'cloud_transient' ? Math.sin(tickIndex * 0.7) * 95 : wave
  const irradianceWm2 = Math.round(clamp(profile.irradianceBase + irrJitter, 180, 1120))
  const panelTempC = Number(
    clamp(profile.tempBase + Math.sin(tickIndex * 0.3) * 0.65 - (cleaningPhase === 'Spraying' ? 3.2 : 0), 18, 76).toFixed(1),
  )

  const expectedPowerW = Number(Math.max(30, RATED_POWER_W * (irradianceWm2 / 1000)).toFixed(1))
  const tempLoss = Math.max(0, (panelTempC - 25) * 0.0038)
  const dustLoss = Math.min(0.65, (dustCoveragePct / 100) * 0.88)
  const otherLoss = (profile.shadingLossPct + profile.faultLossPct) / 100
  const factor = Math.max(0.18, (1 - tempLoss) * (1 - dustLoss) * (1 - otherLoss))

  const actualPowerW = Number((expectedPowerW * factor).toFixed(1))
  const performancePct = Number(clamp((actualPowerW / expectedPowerW) * 100, 0, 100).toFixed(1))
  const voltageV = Number(
    clamp(41.8 - Math.max(0, panelTempC - 25) * 0.11 - profile.faultLossPct * 0.18 + Math.sin(tickIndex * 0.4) * 0.15, 26, 44).toFixed(2),
  )
  const currentA = Number((actualPowerW / voltageV).toFixed(2))

  let systemStatus = profile.status
  if (cleaningPhase !== 'Standby' && cleaningPhase !== 'Completed') {
    systemStatus = 'Cleaning'
  } else if (dustCoveragePct < 6 && profile.faultLossPct === 0 && profile.tempBase < 55 && profile.shadingLossPct === 0) {
    systemStatus = 'Optimal'
  }

  return {
    panelId: 'SG-ARRAY-01',
    ratedPowerW: RATED_POWER_W,
    scenario: scenarioId,
    scenarioLabel: profile.label,
    expectedPowerW,
    actualPowerW,
    performancePct,
    voltageV,
    currentA,
    panelTempC,
    irradianceWm2,
    dustCoveragePct: Number(dustCoveragePct.toFixed(1)),
    surfaceCondition: dustCoveragePct >= 15 ? 'Soiled' : dustCoveragePct >= 7 ? 'Light Dust' : 'Clear',
    systemStatus,
    soilingLossW: Number((expectedPowerW * dustLoss).toFixed(1)),
    thermalLossW: Number((expectedPowerW * tempLoss).toFixed(1)),
    otherLossW: Number((expectedPowerW * otherLoss).toFixed(1)),
    faultLossPct: profile.faultLossPct,
    shadingLossPct: profile.shadingLossPct,
  }
}

export function buildInitialHistory(scenarioId, dustPct) {
  const now = Date.now()
  const series = []
  for (let i = 19; i >= 0; i--) {
    const t = new Date(now - i * 4000)
    const snap = computeTelemetryTick(scenarioId, dustPct, 20 - i, 'Standby')
    series.push({
      time: formatTime(t),
      expectedW: snap.expectedPowerW,
      actualW: snap.actualPowerW,
      irradianceWm2: snap.irradianceWm2,
      performancePct: snap.performancePct,
      dustPct: snap.dustCoveragePct,
      tempC: snap.panelTempC,
    })
  }
  return series
}

export const INITIAL_ALERTS = [
  {
    id: 'ALT-204',
    severity: 'warning',
    title: 'Surface dust accumulation rising',
    detail: 'Simulated coverage at 11.8% on SG-ARRAY-01; approaching 15.0% auto-clean trigger.',
    timestamp: '12:24',
  },
  {
    id: 'ALT-203',
    severity: 'info',
    title: 'Virtual OpenCV baseline calibrated',
    detail: 'Simulated reference frame verified against clear-sky irradiance model.',
    timestamp: '11:52',
  },
  {
    id: 'ALT-202',
    severity: 'resolved',
    title: 'Morning hydro-wash cycle verified',
    detail: 'Simulated dust dropped from 16.4% to 1.9%; +52.3 W power recovered.',
    timestamp: '10:16',
  },
]

export const INITIAL_CLEANING_HISTORY = [
  {
    id: 'CLN-104',
    timestamp: '10:15',
    trigger: 'Auto Dust Threshold (>15%)',
    dustBeforePct: 16.4,
    dustAfterPct: 1.9,
    powerRecoveredW: 52.3,
    waterUsedL: 0.42,
    durationSec: 18,
    status: 'Completed',
  },
  {
    id: 'CLN-103',
    timestamp: '08:30',
    trigger: 'Scheduled Morning Rinse',
    dustBeforePct: 9.2,
    dustAfterPct: 1.4,
    powerRecoveredW: 26.8,
    waterUsedL: 0.35,
    durationSec: 14,
    status: 'Completed',
  },
  {
    id: 'CLN-102',
    timestamp: 'Yesterday 16:40',
    trigger: 'Manual Operator Trigger',
    dustBeforePct: 21.5,
    dustAfterPct: 2.1,
    powerRecoveredW: 68.4,
    waterUsedL: 0.49,
    durationSec: 22,
    status: 'Completed',
  },
]
