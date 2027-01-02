'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

async function freePort() {
  const s = net.createServer();
  await new Promise((resolve, reject) => s.listen(0, '127.0.0.1', resolve).once('error', reject));
  const port = s.address().port;
  await new Promise(resolve => s.close(resolve));
  return port;
}

let child, base;
test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', APP_ORIGIN: 'https://example.test', ALLOW_LOCALHOST: 'false', STATIC_EGRESS_IP: '' },
    stdio: 'ignore'
  });
  let ready = false;
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(base + '/health'); if (r.ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.equal(ready, true, 'backend process should start');
});
test.after(() => { if (child && !child.killed) child.kill('SIGTERM'); });

test('health identifies backend version without claiming broker connectivity', async () => {
  const r = await fetch(base + '/health'); const d = await r.json();
  assert.equal(r.status, 200); assert.equal(d.version, '1.9.1');
  assert.equal(d.backendConnected, true); assert.equal(d.brokerConnected, false);
  assert.equal(d.tradingEnabled, false); assert.equal(d.staticEgressIpConfigured, false);
});

test('readiness lists broker blockers and keeps live trading locked', async () => {
  const r = await fetch(base + '/api/readiness'); const d = await r.json();
  assert.equal(r.status, 200); assert.equal(d.backend.ready, true);
  assert.equal(d.readyForPaperTrading, false); assert.equal(d.readyForLiveTrading, false);
  assert.equal(d.liveTrading.locked, true); assert.equal(d.brokers.angelone.adapter, 'scaffold');
  assert.ok(d.blockers.length >= 3);
});

test('broker quote endpoint never returns fabricated prices', async () => {
  const r = await fetch(base + '/api/market/quotes?broker=angelone&symbols=RELIANCE');
  const d = await r.json();
  assert.equal(r.status, 503); assert.equal(d.backendConnected, true);
  assert.equal(d.brokerConnected, false); assert.deepEqual(d.quotes, {});
  assert.equal(d.tradingEnabled, false);
});

test('unknown broker is rejected and CORS remains restricted', async () => {
  const badBroker = await fetch(base + '/api/market/quotes?broker=unknown');
  assert.equal(badBroker.status, 400);
  const allowed = await fetch(base + '/health', { headers: { Origin: 'https://example.test' } });
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://example.test');
  const denied = await fetch(base + '/health', { headers: { Origin: 'https://attacker.test' } });
  assert.equal(denied.status, 403);
});
