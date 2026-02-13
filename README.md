Mission Control for OpenClaw

Stack
- Backend: Node.js (Express + Socket.IO), runs in Docker
- Frontend: React (Vite), deployable to Vercel; local dev via Docker
- Auth: Token header (Gateway token) for API calls; optional basic auth for UI

Quick start (local, no install)
- docker compose up --build
- Open http://localhost:5173

Services
- api: exposes /api/health, /api/channels, /api/alerts, /api/exec (restricted)
- web: React dashboard

Config
- Copy .env.example to .env and set:
  GATEWAY_BASE=http://127.0.0.1:18789
  GATEWAY_TOKEN=<<from ~/.openclaw/openclaw.json gateway.auth.token>>
  MC_API_TOKEN=change-me

Security
- api only accepts requests with header: X-API-Key: ${MC_API_TOKEN}
- exec endpoints are disabled by default; enable with MC_ENABLE_EXEC=true
