# Backend — Turab Trade Automation v1.9.0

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
