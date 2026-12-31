TURABI SMART AUTOMATION — v1.8.13

This backend documentation is aligned with the v1.8.13 application source package. The backend remains a health/status and adapter scaffold; it does not provide working broker authentication, live quotes, order execution, or broker-native SL.

MODES
- Simulated: local virtual market feed and virtual orders; broker login is not required.
- Paper: intended to use the selected broker's official live market data after broker authentication. This release deliberately blocks Paper orders because no official Navia/Angel One adapter, credentials, authenticated session or live quote stream has been configured.
- Live: remains locked. No real order endpoint exists in this scaffold.

BACKEND
- GET /api/health: backend health only; it does not mean a broker is connected.
- GET /api/brokers: lists Navia and Angel One adapter scaffold status.
- GET /api/market/quotes: returns HTTP 503 until an official authenticated broker market-data adapter is implemented.
- backend/adapters contains interface scaffolds only. It does not contain broker endpoints, credentials or order execution code.

SECURITY / DEPLOYMENT
- Never put API keys, passwords, PINs, TOTP seeds or access tokens in app.js, index.html, GitHub or .env.example.
- Store secrets only in a server-side encrypted secret store or managed environment secrets, with per-user isolation and rotation.
- A Render URL is not a static outbound IP. Confirm the hosting provider's static egress IP and each broker's current requirements before enabling API order traffic.
- APP_ORIGIN should be set to the exact deployed app origin, e.g. https://turabitrading-netizen.github.io. For the Game repository's Pages site, update this to its exact origin.
- This build does not claim Navia or Angel One connectivity. Broker status remains disconnected until real official API integration and tests are complete.

VIRTUAL FUNDS
- Simulated and Paper modes use separate local virtual ledgers, starting at INR 1,000,000 each.
- Reset Virtual Funds resets the selected mode only, and is blocked while positions or pending orders exist. History is preserved.

DEPLOY
- Root Directory: blank when server.js/package.json are in repository root.
- Build Command: npm install (no external dependencies required).
- Start Command: npm start.
