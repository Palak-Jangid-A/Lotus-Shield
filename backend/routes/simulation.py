from datetime import datetime, timezone
import math
import random
from flask import Blueprint, jsonify, request

from services.inspection import analyze_panel_image, inspect_surface

simulation_bp = Blueprint("simulation", __name__)

SCENARIO_PROFILES = {
    "optimal": {
        "label": "Optimal Clear Sky",
        "irradianceWm2": 945,
        "panelTempC": 38.4,
        "dustCoveragePct": 2.4,
        "shadingLossPct": 0.0,
        "faultLossPct": 0.0,
        "systemStatus": "Optimal",
    },
    "light_dust": {
        "label": "Light Dust Buildup",
        "irradianceWm2": 910,
        "panelTempC": 41.2,
        "dustCoveragePct": 11.8,
        "shadingLossPct": 0.0,
        "faultLossPct": 0.0,
        "systemStatus": "Watch",
    },
    "heavy_soiling": {
        "label": "Heavy Soiling Event",
        "irradianceWm2": 930,
        "panelTempC": 44.5,
        "dustCoveragePct": 28.6,
        "shadingLossPct": 0.0,
        "faultLossPct": 0.0,
        "systemStatus": "Degraded",
    },
    "cloud_transient": {
        "label": "Low Sunlight (Cloud Cover)",
        "irradianceWm2": 340,
        "panelTempC": 27.2,
        "dustCoveragePct": 3.5,
        "shadingLossPct": 0.0,
        "faultLossPct": 0.0,
        "systemStatus": "Low Irradiance",
    },
    "thermal_derating": {
        "label": "Overheating (High Thermal Load)",
        "irradianceWm2": 1030,
        "panelTempC": 64.5,
        "dustCoveragePct": 4.2,
        "shadingLossPct": 0.0,
        "faultLossPct": 0.0,
        "systemStatus": "Thermal Alert",
    },
    "fault_shading": {
        "label": "Post-Clean Residual Fault",
        "irradianceWm2": 920,
        "panelTempC": 55.2,
        "dustCoveragePct": 2.1,
        "shadingLossPct": 9.0,
        "faultLossPct": 21.0,
        "systemStatus": "Fault Watch",
    },
}

STATE = {
    "panelId": "SG-ARRAY-01",
    "ratedPowerW": 450.0,
    "scenario": "optimal",
    "dustCoveragePct": 2.4,
    "cleaningStatus": "Standby",
    "cleaningActive": False,
    "lastInspection": None,
    "cleaningCyclesCompleted": 14,
    "cleaningHistory": [
        {
            "id": "CLN-104",
            "timestamp": "10:15",
            "trigger": "Auto Dust Threshold (>15%)",
            "dustBeforePct": 16.4,
            "dustAfterPct": 1.9,
            "powerRecoveredW": 52.3,
            "waterUsedL": 0.42,
            "durationSec": 18,
            "status": "Completed",
        },
        {
            "id": "CLN-103",
            "timestamp": "08:30",
            "trigger": "Scheduled Morning Rinse",
            "dustBeforePct": 9.2,
            "dustAfterPct": 1.4,
            "powerRecoveredW": 26.8,
            "waterUsedL": 0.35,
            "durationSec": 14,
            "status": "Completed",
        },
    ],
    "alerts": [
        {
            "id": "ALT-201",
            "severity": "info",
            "title": "Array operating in optimal simulation mode",
            "detail": "SG-ARRAY-01 baseline synced (software simulation, no hardware attached).",
            "timestamp": "12:30",
        },
    ],
}


def compute_snapshot():
    profile = SCENARIO_PROFILES.get(STATE["scenario"], SCENARIO_PROFILES["optimal"])
    irradiance = profile["irradianceWm2"] + random.uniform(-10, 10)
    temp_c = profile["panelTempC"] + random.uniform(-0.35, 0.35)
    dust_pct = STATE["dustCoveragePct"]

    expected_w = max(25.0, STATE["ratedPowerW"] * (irradiance / 1000.0))
    temp_loss = max(0.0, (temp_c - 25.0) * 0.0038)
    dust_loss = min(0.65, (dust_pct / 100.0) * 0.88)
    other_loss = (profile["shadingLossPct"] + profile["faultLossPct"]) / 100.0

    total_factor = max(0.18, (1.0 - temp_loss) * (1.0 - dust_loss) * (1.0 - other_loss))
    actual_w = expected_w * total_factor
    perf_pct = min(100.0, (actual_w / expected_w) * 100.0) if expected_w > 0 else 0.0

    voltage_v = max(26.0, 41.8 - max(0.0, temp_c - 25.0) * 0.11 - (profile["faultLossPct"] * 0.18))
    current_a = actual_w / voltage_v if voltage_v > 0 else 0.0

    return {
        "panelId": STATE["panelId"],
        "scenario": STATE["scenario"],
        "scenarioLabel": profile["label"],
        "ratedPowerW": round(STATE["ratedPowerW"], 1),
        "expectedPowerW": round(expected_w, 1),
        "actualPowerW": round(actual_w, 1),
        "outputPowerW": round(actual_w, 1),
        "performancePct": round(perf_pct, 1),
        "efficiencyPct": round(perf_pct, 1),
        "voltageV": round(voltage_v, 2),
        "currentA": round(current_a, 2),
        "panelTempC": round(temp_c, 1),
        "irradianceWm2": round(irradiance, 0),
        "dustCoveragePct": round(dust_pct, 1),
        "surfaceCondition": "Soiled" if dust_pct >= 15 else ("Light Dust" if dust_pct >= 7 else "Clear"),
        "cleaningStatus": STATE["cleaningStatus"],
        "cleaningActive": STATE["cleaningActive"],
        "cleaningCyclesCompleted": STATE["cleaningCyclesCompleted"],
        "systemStatus": "Cleaning" if STATE["cleaningActive"] else profile["systemStatus"],
        "lastInspection": STATE["lastInspection"],
        "alerts": STATE["alerts"][:10],
        "cleaningHistory": STATE["cleaningHistory"][:10],
        "mode": "simulation",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@simulation_bp.get("/status")
def status():
    return jsonify(compute_snapshot())


@simulation_bp.get("/telemetry")
def telemetry():
    snap = compute_snapshot()
    ratio = snap["performancePct"] / 100.0
    points = []
    for idx in range(18):
        phase = idx / 17.0
        diurnal = math.sin(phase * math.pi)
        base_irr = max(120.0, snap["irradianceWm2"] * (0.45 + 0.58 * diurnal))
        exp_w = round(STATE["ratedPowerW"] * (base_irr / 1000.0), 1)
        act_w = round(exp_w * max(0.25, min(1.0, ratio + random.uniform(-0.02, 0.02))), 1)
        hour_label = f"{6 + int(idx * 0.7):02d}:{(idx * 20) % 60:02d}"
        points.append(
            {
                "time": hour_label,
                "hour": hour_label,
                "expectedW": exp_w,
                "actualW": act_w,
                "powerW": act_w,
                "irradianceWm2": round(base_irr, 0),
                "performancePct": round((act_w / exp_w) * 100.0, 1) if exp_w else 0.0,
            }
        )
    return jsonify({"panelId": STATE["panelId"], "scenario": STATE["scenario"], "series": points})


@simulation_bp.post("/scenario")
def set_scenario():
    payload = request.get_json(silent=True) or {}
    scenario = payload.get("scenario", "optimal")
    if scenario not in SCENARIO_PROFILES:
        return jsonify({"error": "Unknown scenario"}), 400

    STATE["scenario"] = scenario
    profile = SCENARIO_PROFILES[scenario]
    STATE["dustCoveragePct"] = profile["dustCoveragePct"]
    STATE["cleaningActive"] = False
    STATE["cleaningStatus"] = "Standby"
    STATE["alerts"].insert(
        0,
        {
            "id": f"ALT-{random.randint(300, 999)}",
            "severity": "warning" if profile["systemStatus"] != "Optimal" else "info",
            "title": f"Scenario switched: {profile['label']}",
            "detail": f"Simulated telemetry adapted to {profile['label']} profile.",
            "timestamp": datetime.now().strftime("%H:%M"),
        },
    )
    return jsonify(compute_snapshot())


@simulation_bp.post("/inspect")
def run_inspection():
    # Support actual uploaded image via multipart/form-data ('image' or 'file')
    uploaded = request.files.get("image") or request.files.get("file")
    if uploaded is not None:
        raw_bytes = uploaded.read()
        if not raw_bytes:
            return jsonify({"error": "Empty image file uploaded"}), 400
        try:
            result = analyze_panel_image(raw_bytes, source_label=uploaded.filename or "uploaded-image")
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

        STATE["dustCoveragePct"] = result["coveragePct"]
        STATE["lastInspection"] = result
        STATE["alerts"].insert(
            0,
            {
                "id": f"ALT-{random.randint(300, 999)}",
                "severity": "warning" if result["dustDetected"] else "resolved",
                "title": f"OpenCV inspected uploaded image ({uploaded.filename or 'frame'})",
                "detail": f"Detected {result['coveragePct']}% dust ({result['particleCountEstimate']} regions, {result['engine']}).",
                "timestamp": datetime.now().strftime("%H:%M"),
            },
        )
        return jsonify(result)

    # Otherwise inspect a synthetic frame matching current simulated dust coverage
    payload = request.get_json(silent=True) or {}
    if "dustCoveragePct" in payload:
        try:
            STATE["dustCoveragePct"] = max(0.0, min(100.0, float(payload["dustCoveragePct"])))
        except (TypeError, ValueError):
            pass

    result = inspect_surface(STATE["dustCoveragePct"])
    STATE["lastInspection"] = result
    return jsonify(result)


@simulation_bp.post("/cleaning/trigger")
def trigger_cleaning():
    before = round(STATE["dustCoveragePct"], 1)
    after = round(max(1.2, before * 0.14), 1)
    recovered = round(max(2.5, (before - after) * 3.1), 1)
    STATE["dustCoveragePct"] = after
    STATE["cleaningCyclesCompleted"] += 1
    STATE["cleaningStatus"] = "Completed"
    STATE["cleaningActive"] = False
    STATE["cleaningHistory"].insert(
        0,
        {
            "id": f"CLN-{105 + STATE['cleaningCyclesCompleted']}",
            "timestamp": datetime.now().strftime("%H:%M"),
            "trigger": "Manual Dashboard Trigger",
            "dustBeforePct": before,
            "dustAfterPct": after,
            "powerRecoveredW": recovered,
            "waterUsedL": round(0.28 + before * 0.012, 2),
            "durationSec": 16,
            "status": "Completed",
        },
    )
    STATE["alerts"].insert(
        0,
        {
            "id": f"ALT-{random.randint(300, 999)}",
            "severity": "resolved",
            "title": "Simulated hydro-wash completed",
            "detail": f"Dust reduced from {before}% to {after}% (simulated); +{recovered} W recovered.",
            "timestamp": datetime.now().strftime("%H:%M"),
        },
    )
    return jsonify(compute_snapshot())
