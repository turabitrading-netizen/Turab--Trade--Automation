'use strict';

const http = require('node:http');
const { URL } = require('node:url');
const PORT = Number(process.env.PORT || 3000);
const HOST = (process.env.HOST || '0.0.0.0').trim() || '0.0.0.0';
const APP_ORIGIN = (process.env.APP_ORIGIN || '').trim();
const ALLOW_LOCALHOST = process.env.ALLOW_LOCALHOST === 'true';
const STATIC_EGRESS_IP = (process.env.STATIC_EGRESS_IP || '').trim();
const VERSION = '1.9.1';

function send(res, status, body, origin) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    ...(origin ? {
      'Access-Control-Allow-Origin': origin,
      'Vary': 'Origin',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    } : {})
  });
  res.end(JSON.stringify(body));
}

function allowedOrigin(origin) {
  if (!origin) return '';
  if (APP_ORIGIN && origin === APP_ORIGIN) return origin;
  if (ALLOW_LOCALHOST && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return null;
}

function readiness() {
  return {
    ok: true,
    version: VERSION,
    backend: { online: true, ready: true },
    marketData: { ready: false, providerAdaptersImplemented: false },
    brokers: {
      navia: { connected: false, marketDataReady: false, orderExecutionReady: false, adapter: 'scaffold' },
      angelone: { connected: false, marketDataReady: false, orderExecutionReady: false, adapter: 'scaffold' }
    },
    liveTrading: { enabled: false, locked: true },
    staticEgressIp: { configured: Boolean(STATIC_EGRESS_IP), valueExposed: false },
    readyForPaperTrading: false,
    readyForLiveTrading: false,
    blockers: [
      'No official broker authentication session is configured.',
      'Angel One and Navia adapters are scaffolds; live market quotes are not implemented.',
      'Broker order execution and broker-native protective orders are not implemented.',
      ...(!STATIC_EGRESS_IP ? ['No static egress IP is configured on this backend.'] : [])
    ]
  };
}

const server = http.createServer((req, res) => {
  const originHeader = req.headers.origin || '';
  const corsOrigin = allowedOrigin(originHeader);
  if (originHeader && corsOrigin === null) {
    return send(res, 403, { ok: false, error: 'Origin not allowed' });
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsOrigin ? {
      'Access-Control-Allow-Origin': corsOrigin,
      'Vary': 'Origin',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '600'
    } : {});
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'GET' && ['/health', '/api/health'].includes(url.pathname)) {
    return send(res, 200, {
      ok: true,
      service: 'turabi-smart-automation-backend',
      version: VERSION,
      backendConnected: true,
      brokerConnected: false,
      tradingEnabled: false,
      staticEgressIpConfigured: Boolean(STATIC_EGRESS_IP),
      timestamp: new Date().toISOString(),
      message: 'Backend online. Broker adapters are scaffolds only; no broker login, live quotes or order execution is enabled.'
    }, corsOrigin);
  }

  if (req.method === 'GET' && ['/api/readiness', '/api/status'].includes(url.pathname)) {
    return send(res, 200, readiness(), corsOrigin);
  }

  if (req.method === 'GET' && url.pathname === '/api/brokers') {
    return send(res, 200, {
      ok: true,
      version: VERSION,
      selected: ['navia', 'angelone'].includes(String(url.searchParams.get('broker') || '').toLowerCase())
        ? String(url.searchParams.get('broker')).toLowerCase() : null,
      brokers: [
        { id: 'navia', name: 'Navia', adapter: 'scaffold', connected: false, marketDataReady: false, orderExecutionReady: false, nativeSLReady: false },
        { id: 'angelone', name: 'Angel One', adapter: 'scaffold', connected: false, marketDataReady: false, orderExecutionReady: false, nativeSLReady: false }
      ],
      message: 'Broker adapters are interface scaffolds only. Official API credentials, authentication, market data, order execution and static-IP approval are not configured.'
    }, corsOrigin);
  }

  if (req.method === 'GET' && url.pathname === '/api/market/quotes') {
    const broker = String(url.searchParams.get('broker') || '').toLowerCase();
    if (!['navia', 'angelone'].includes(broker)) {
      return send(res, 400, {
        ok: false, backendConnected: true, brokerConnected: false,
        tradingEnabled: false, quotes: {}, timestamp: new Date().toISOString(),
        reason: 'Choose a supported broker identifier: navia or angelone.'
      }, corsOrigin);
    }
    return send(res, 503, {
      ok: false,
      version: VERSION,
      backendConnected: true,
      brokerConnected: false,
      broker: broker,
      brokerNativeSLAvailable: null,
      tradingEnabled: false,
      quotes: {},
      timestamp: new Date().toISOString(),
      reason: `${broker === 'angelone' ? 'Angel One' : 'Navia'} adapter is not implemented or authenticated. Paper orders remain blocked; no simulated prices are returned by this endpoint.`
    }, corsOrigin);
  }

  return send(res, 404, { ok: false, error: 'Not found' }, corsOrigin);
});

server.listen(PORT, HOST, () => console.log(`Turabi backend v${VERSION} listening on ${HOST}:${PORT}`));
function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
