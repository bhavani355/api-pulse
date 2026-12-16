import test from 'node:test';
import assert from 'node:assert/strict';
import { validateInput, validateTarget } from '../src/services/validation.js';
import { probe, classify } from '../src/services/probe.js';
import { applyResult, uptime } from '../src/services/transitions.js';
const allowedOrigins = ['https://example.com'];
const fresh = () => ({ totalChecks: 0, successfulChecks: 0, history: [], incidents: [] });
const result = (status, time = 0) => ({ status, code: status === 'UP' ? 200 : 503, latency: 100, error: status === 'UP' ? '' : 'HTTP 503', checkedAt: new Date(time) });
test('accepts approved HTTPS and demo targets', () => {
  assert.equal(validateTarget('https://example.com/health', allowedOrigins), 'https://example.com/health');
  assert.equal(validateTarget('demo://service', allowedOrigins), 'demo://service');
});
test('rejects local, unapproved and credential URLs', () => {
  for (const url of ['http://127.0.0.1', 'https://169.254.169.254/', 'https://other.com', 'https://user:pass@example.com', 'https://example.com.evil.test']) assert.throws(() => validateTarget(url, allowedOrigins));
});
test('validates name, interval and immutable URL', () => {
  assert.throws(() => validateInput({ name: '', interval: 30 }, allowedOrigins));
  assert.throws(() => validateInput({ name: 'A', interval: 1 }, allowedOrigins));
  assert.throws(() => validateInput({ name: 'A', interval: 30, url: 'demo://service' }, allowedOrigins, true));
  assert.deepEqual(validateInput({ name: ' A ', interval: 30 }, allowedOrigins, true), { name: 'A', interval: 30 });
});
test('rejects control characters and unknown fields', () => {
  assert.throws(
    () => validateInput({ name: 'Demo\nService', interval: 30, url: 'demo://service' }, allowedOrigins),
    /control characters/
  );
  assert.throws(
    () => validateTarget('https://example.com/\nhealth', allowedOrigins),
    /control characters/
  );
  assert.throws(
    () => validateInput({ name: 'Demo', interval: 30, url: 'demo://service', status: 'UP' }, allowedOrigins),
    /Unexpected field/
  );
  assert.throws(
    () => validateInput({ name: 'Demo', interval: 30, status: 'UP' }, allowedOrigins, true),
    /Unexpected field/
  );
});
test('rejects invalid body and interval types', () => {
  for (const body of [null, [], 'invalid']) {
    assert.throws(() => validateInput(body, allowedOrigins), /Invalid request body/);
  }
  for (const interval of ['30', 30.5, NaN, 29, 3601]) {
    assert.throws(
      () => validateInput({ name: 'Demo', interval, url: 'demo://service' }, allowedOrigins),
      /Interval/
    );
  }
});
test('validates required fields and interval boundaries', () => {
  assert.throws(
    () => validateInput({ name: 'A'.repeat(81), interval: 30, url: 'demo://service' }, allowedOrigins),
    /Name/
  );
  assert.throws(
    () => validateInput({ name: 'A', interval: 30 }, allowedOrigins),
    /valid target URL/
  );
  assert.throws(
    () => validateInput({ name: 'A', url: 'demo://service' }, allowedOrigins),
    /Interval/
  );
  assert.deepEqual(
    validateInput({ name: 'A', interval: 30, url: 'demo://service' }, allowedOrigins),
    { name: 'A', interval: 30, url: 'demo://service' }
  );
  assert.equal(
    validateInput({ name: 'A', interval: 3600, url: 'demo://service' }, allowedOrigins).interval,
    3600
  );
});
test('classifies only 2xx as UP', () => { for (const code of [200, 204, 299]) assert.equal(classify(code), 'UP'); for (const code of [301, 400, 503]) assert.equal(classify(code), 'DOWN'); });
test('probe uses GET without redirects', async () => {
  const outcome = await probe('https://example.com', { allowedOrigins, fetchImpl: async (url, options) => { assert.equal(options.method, 'GET'); assert.equal(options.redirect, 'manual'); return { status: 302 }; } });
  assert.equal(outcome.status, 'DOWN'); assert.equal(outcome.code, 302);
});
test('network and timeout failures are DOWN', async () => {
  for (const name of ['TypeError', 'TimeoutError']) { const r = await probe('https://example.com', { allowedOrigins, fetchImpl: async () => { throw Object.assign(new Error(), { name }); } }); assert.equal(r.status, 'DOWN'); assert.equal(r.code, null); assert.ok(r.error); }
});
test('network failures distinguish timeout and generic errors', async () => {
  const timeout = await probe('https://example.com', {
    allowedOrigins,
    fetchImpl: async () => { throw Object.assign(new Error(), { name: 'AbortError' }); }
  });
  assert.equal(timeout.status, 'DOWN');
  assert.equal(timeout.error, 'Request timed out');

  const network = await probe('https://example.com', {
    allowedOrigins,
    fetchImpl: async () => { throw new Error('connection refused'); }
  });
  assert.equal(network.status, 'DOWN');
  assert.equal(network.error, 'Network request failed');
});
test('simulated service toggles between UP and DOWN', async () => {
  assert.equal((await probe('demo://service', { allowedOrigins })).status, 'UP');
  assert.equal((await probe('demo://service', { allowedOrigins, demoDown: true })).status, 'DOWN');
});
test('opens one incident, resolves on recovery and reopens for new failure', () => {
  const e = fresh(); applyResult(e, result('DOWN', 1)); applyResult(e, result('DOWN', 2)); assert.equal(e.incidents.length, 1);
  applyResult(e, result('UP', 3)); assert.equal(e.incidents[0].resolvedAt.getTime(), 3); assert.equal(uptime(e), 33.3);
  applyResult(e, result('DOWN', 4)); assert.equal(e.incidents.length, 2); assert.equal(e.incidents[1].resolvedAt, null);
});
test('repeated failures and separate recovery cycles are isolated', () => {
  const endpoint = fresh();
  for (let time = 1; time <= 5; time++) applyResult(endpoint, result('DOWN', time));
  assert.equal(endpoint.incidents.length, 1);
  assert.equal(endpoint.incidents[0].startedAt.getTime(), 1);

  applyResult(endpoint, result('UP', 6));
  assert.equal(endpoint.incidents[0].resolvedAt.getTime(), 6);

  applyResult(endpoint, result('UP', 7));
  assert.equal(endpoint.incidents.length, 1);

  applyResult(endpoint, result('DOWN', 8));
  applyResult(endpoint, result('DOWN', 9));
  assert.equal(endpoint.incidents.length, 2);
  assert.equal(endpoint.incidents[1].resolvedAt, null);
});
test('success rate covers mixed, exact and empty histories', () => {
  assert.equal(uptime(fresh()), null);
  const endpoint = fresh();
  for (const status of ['UP', 'UP', 'DOWN']) applyResult(endpoint, result(status));
  assert.equal(endpoint.totalChecks, 3);
  assert.equal(endpoint.successfulChecks, 2);
  assert.equal(uptime(endpoint), 66.7);
});
test('caps stored history while retaining lifetime check totals', () => {
  const e = fresh(); assert.equal(uptime(e), null); for (let i = 0; i < 110; i++) applyResult(e, result('UP', i)); assert.equal(e.history.length, 100); assert.equal(e.totalChecks, 110); assert.equal(uptime(e), 100);
});
