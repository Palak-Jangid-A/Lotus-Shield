from flask import Blueprint, jsonify
from datetime import datetime, timezone

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health():
    return jsonify(
        {
            "ok": True,
            "service": "solarguard-ai-backend",
            "simulation": True,
            "hardwareConnected": False,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    )
