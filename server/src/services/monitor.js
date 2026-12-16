import Endpoint from '../models/Endpoint.js';
import { AppError } from './validation.js';
import { probe } from './probe.js';
import { applyResult } from './transitions.js';

export function createMonitor(allowedOrigins) {
  const busy = new Set();
  let demoDown = false, sweeping = false;
  async function check(id) {
    const key = String(id);
    if (busy.has(key)) throw new AppError(409, 'A check is already running. Try again shortly.');
    busy.add(key);
    try {
      const endpoint = await Endpoint.findById(key);
      if (!endpoint) throw new AppError(404, 'Monitor not found.');
      const result = await probe(endpoint.url, { allowedOrigins, demoDown });
      applyResult(endpoint, result);
      await endpoint.save();
      return endpoint;
    } finally { busy.delete(key); }
  }
  async function sweep() {
    if (sweeping) return;
    sweeping = true;
    try {
      const endpoints = await Endpoint.find({}, 'interval lastCheckedAt').lean();
      const due = endpoints.filter(e => !e.lastCheckedAt || Date.now() - e.lastCheckedAt.getTime() >= e.interval * 1000);
      // Small batches keep the local monitoring worker responsive without unbounded concurrency.
      for (let i = 0; i < due.length; i += 4) {
        await Promise.allSettled(due.slice(i, i + 4).map(async e => {
          try { await check(e._id); }
          catch (err) { if (![404, 409].includes(err.status)) console.error('Scheduled check failed:', err.name); }
        }));
      }
    } catch (err) { console.error('Monitoring sweep failed:', err.name); }
    finally { sweeping = false; }
  }
  return { check, sweep, isBusy: id => busy.has(String(id)), getDemo: () => demoDown, setDemo: value => { demoDown = value; } };
}
