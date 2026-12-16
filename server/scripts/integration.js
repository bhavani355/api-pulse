// Run with the local backend already running. Requires an unused demo://service target.
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:5000/api';
async function request(path, method = 'GET', body) {
  const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  return { status: response.status, data: response.status === 204 ? null : await response.json() };
}
const health = await request('/health');
assert.equal(health.data.database, 'connected');
const list = await request('/endpoints');
assert.equal(list.status, 200);
assert.ok(!list.data.some(e => e.url === 'demo://service'), 'Remove existing demo monitor before running this test.');
let id;
const originalDemo = (await request('/config')).data.demoDown;
async function retry(path, method, body) {
  for (let i = 0; i < 8; i++) {
    const r = await request(path, method, body);
    if (r.status !== 409) return r;
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  throw new Error('Monitor remained busy. Retry integration test.');
}
try {
  assert.equal((await request('/endpoints', 'POST', { name: '', interval: 30, url: 'demo://service' })).status, 400);
  assert.equal((await request('/endpoints', 'POST', { name: 'Unsafe', interval: 30, url: 'http://127.0.0.1' })).status, 400);
  assert.equal((await request('/endpoints', 'POST', { interval: 30, url: 'demo://service' })).status, 400);
  assert.equal((await request('/endpoints', 'POST', { name: 'String interval', interval: '30', url: 'demo://service' })).status, 400);
  assert.equal((await request('/endpoints', 'POST', { name: 'Unknown field', interval: 30, url: 'demo://service', status: 'UP' })).status, 400);
  assert.equal((await request('/endpoints/invalid/check', 'POST')).status, 400);
  assert.equal((await request('/endpoints/invalid', 'PATCH', { name: 'Invalid ID', interval: 30 })).status, 400);
  assert.equal((await request('/endpoints/invalid', 'DELETE')).status, 400);
  await request('/demo', 'PUT', { down: false });
  const create = await request('/endpoints', 'POST', { name: 'Integration test monitor', interval: 3600, url: 'demo://service' });
  assert.equal(create.status, 201); id = create.data._id;
  assert.equal((await request('/endpoints', 'POST', { name: 'Duplicate', interval: 30, url: 'demo://service' })).status, 409);
  const update = await retry(`/endpoints/${id}`, 'PATCH', { name: 'Integration test updated', interval: 3600 });
  assert.equal(update.status, 200); assert.equal(update.data.name, 'Integration test updated');
  assert.equal((await retry(`/endpoints/${id}`, 'PATCH', { name: 'Immutable URL', interval: 3600, url: 'demo://service' })).status, 400);
  assert.equal((await retry(`/endpoints/${id}`, 'PATCH', { name: 'Unknown field', interval: 3600, status: 'UP' })).status, 400);
  const up = await retry(`/endpoints/${id}/check`, 'POST'); assert.equal(up.status, 200); assert.equal(up.data.status, 'UP');
  await request('/demo', 'PUT', { down: true });
  const down = await retry(`/endpoints/${id}/check`, 'POST'); assert.equal(down.data.status, 'DOWN'); assert.equal(down.data.incidents.filter(i => !i.resolvedAt).length, 1);
  const repeat = await retry(`/endpoints/${id}/check`, 'POST'); assert.equal(repeat.data.incidents.length, 1);
  assert.equal(repeat.data.incidents.filter(i => !i.resolvedAt).length, 1);
  await request('/demo', 'PUT', { down: false });
  const recovered = await retry(`/endpoints/${id}/check`, 'POST'); assert.equal(recovered.data.status, 'UP'); assert.ok(recovered.data.incidents[0].resolvedAt);
  await request('/demo', 'PUT', { down: true });
  const reopened = await retry(`/endpoints/${id}/check`, 'POST'); assert.equal(reopened.data.status, 'DOWN'); assert.equal(reopened.data.incidents.length, 2);
  assert.equal(reopened.data.incidents.filter(i => !i.resolvedAt).length, 1);
  await request('/demo', 'PUT', { down: false });
  const recoveredAgain = await retry(`/endpoints/${id}/check`, 'POST'); assert.equal(recoveredAgain.status, 200); assert.equal(recoveredAgain.data.status, 'UP'); assert.equal(recoveredAgain.data.incidents.filter(i => !i.resolvedAt).length, 0);
  const stored = (await request('/endpoints')).data.find(e => e._id === id); assert.ok(stored.history.length >= 4); assert.equal(stored.name, 'Integration test updated');
  assert.equal(stored.totalChecks, stored.history.length);
  assert.equal(stored.successfulChecks, stored.history.filter(check => check.status === 'UP').length);
  assert.equal(stored.uptime, Number((100 * stored.successfulChecks / stored.totalChecks).toFixed(1)));
  assert.equal((await request('/endpoints/507f1f77bcf86cd799439011/check', 'POST')).status, 404);
  assert.equal((await request('/endpoints/507f1f77bcf86cd799439011', 'PATCH', { name: 'Missing monitor', interval: 30 })).status, 404);
  assert.equal((await request('/endpoints/507f1f77bcf86cd799439011', 'DELETE')).status, 404);
  assert.equal((await retry(`/endpoints/${id}`, 'DELETE')).status, 204);
  assert.equal((await request(`/endpoints/${id}/check`, 'POST')).status, 404); id = null;
  console.log('PASS: database health, validation, CRUD, duplicate rejection, repeated outages, incident deduplication, recovery, reopening, history totals and 404.');
} finally {
  if (id) await retry(`/endpoints/${id}`, 'DELETE');
  await request('/demo', 'PUT', { down: originalDemo });
}
