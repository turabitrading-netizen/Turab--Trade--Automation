TURAB AL-DHAHAB AUTOMATION v1.8.10

Scoped update only: combined Daily Profit & Loss Risk Control; configurable Daily Loss Limit; Daily Profit Unlimited or custom limit; one Daily P&L Reset control; latched daily risk lock; close losing positions after Daily Loss Limit hit while retaining profitable positions until they turn negative; explicit Live Market Sound start control and Android-compatible AudioContext resume. Existing trading engine, order, SL/target/trailing, funds, broker, and history logic otherwise retained.

TURABI SMART AUTOMATION — v1.8.3

This release restores the v1.8.1 client-side trading engine as the baseline for Simulated Mode and retains the v1.8.2 visual branding. Existing SL/target/trailing calculations are not intentionally redesigned.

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


V1.8.4 UPDATE
- Compact, slimmer header with vertical Backend/Broker/Live controls on the left.
- Menu and language controls sit side-by-side below connection controls.
- Two ad placeholders are stacked on the right.
- Brand subtitle updated to SMART AUTOMATION.
- Simulated Market Watch cards are immediately visible and selectable; MARKET entry always uses current simulated LTP.
- Entry Price is read-only for MARKET execution; LIMIT uses the separate editable Limit Price field.
- English/Hindi UI toggle added for mapped interface labels.
- Simulated prices remain synthetic test prices, not official live market quotes. Paper Trading remains blocked until a verified broker feed is available.

v1.8.7 UI / navigation update
- Removed Backend, Broker and Live Trading quick buttons from the header; the centered logo now has a larger SMART AUTOMATION line and gold underline.
- Backend, broker, Broker-native SL and Live Trading locked indicators remain in Trading & Broker Settings.
- Hamburger menu now opens existing working sections without a page reload: Trading & Broker Settings, Funds & Reports, Order History, Risk Management, and Voice Alert Settings.
- Dashboard retains Market Watch, order panel, pending orders, open positions, funds/P&L, quick risk and voice status. Active positions show SL and T1/T2/T3 values and retain Edit SL/TG and Close actions.
- Auto Trading is shown as OFF / NOT ENABLED because automatic execution is not implemented in this build; no fake control or execution was added.
- Trading Engine, order/risk calculations, SL/target advancement, funds storage and broker feed logic are unchanged.


BACKEND SECURITY UPDATE v1.9.1
- Backend bind address is configurable with HOST. Use HOST=127.0.0.1 behind Nginx on VPS; retain HOST=0.0.0.0 on Render/container hosting.
- .gitignore excludes .env files, node_modules and logs. Never commit real broker credentials or tokens.
- Backend CI tests the loopback bind configuration.
- This is not broker integration: live market data and order execution remain unimplemented; Live Trading remains locked.
