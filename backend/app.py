from flask import Flask, jsonify
from flask_cors import CORS
from datetime import datetime, timezone

from routes.simulation import simulation_bp
from routes.health import health_bp

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": ["http://localhost:5173", "http://127.0.0.1:5173"]}})

app.register_blueprint(health_bp, url_prefix="/api")
app.register_blueprint(simulation_bp, url_prefix="/api")


@app.get("/")
def root():
    return jsonify(
        {
            "name": "SOLARGUARD AI",
            "mode": "software-simulation",
            "status": "online",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
