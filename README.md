# Backend — Turab Trade Automation v1.9.1

This release provides backend health and readiness diagnostics only. It does not implement broker login, live market data, order execution, broker-native protective orders, or app-closed trade management.

## Endpoints
- `GET /health` — backend process health and version.
- `GET /api/readiness` — readiness breakdown and explicit blockers.
- `GET /api/brokers` — Navia and Angel One adapter status.
- `GET /api/market/quotes?broker=navia|angelone` — HTTP 503 until an official authenticated market-data adapter is implemented.

## Environment
- `PORT` defaults to `3000`.
- `APP_ORIGIN` must be the exact frontend origin for browser CORS.
- `ALLOW_LOCALHOST=true` is for local development only.
- `STATIC_EGRESS_IP` is a configuration marker only; it neither provisions a static IP nor verifies broker allowlisting.

Live Trading remains locked. Keep all broker credentials server-side and never put them in frontend files or chat.


## Backend v1.9.1 security update
- Added configurable HOST binding. Keep HOST=0.0.0.0 on Render/container platforms; on a VPS behind Nginx use HOST=127.0.0.1 so port 3000 is not directly exposed.
- Added .gitignore rules for environment files, dependencies, logs and local editor files. Keep real credentials out of GitHub; .env.example contains placeholders only.
- Automated tests start the backend on the loopback interface and verify the reported backend version.
- This remains a diagnostics-only backend: broker authentication, official market data and order execution are not implemented. Live Trading stays locked.
