# SOLARGUARD AI

Software simulation of an intelligent solar panel monitoring, self-cleaning, and fault-detection system. **No physical panel, camera, pump, ESP32, or Arduino is connected.**

## Stack

- Frontend: React, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, Recharts
- Backend: Python Flask, OpenCV, Flask-CORS

## Run locally

Terminal 1 — API:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Terminal 2 — dashboard:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` to Flask on port `5000`.
