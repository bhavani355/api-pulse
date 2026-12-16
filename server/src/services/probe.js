import { performance } from 'node:perf_hooks';
import { DEMO_URL, validateTarget } from './validation.js';

export function classify(code) { return code >= 200 && code < 300 ? 'UP' : 'DOWN'; }

// The demo is deliberately simulated, while approved HTTPS targets use real GET requests.
export async function probe(url, { allowedOrigins, demoDown = false, fetchImpl = fetch, timeoutMs = 5000 }) {
  validateTarget(url, allowedOrigins);
  const started = performance.now();
  let code = null, error = '';
  if (url === DEMO_URL) {
    await new Promise(resolve => setTimeout(resolve, 120));
    code = demoDown ? 503 : 200;
  } else {
    try {
      const response = await fetchImpl(url, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(timeoutMs) });
      code = response.status;
      // Only measure time to response headers; do not read untrusted response bodies.
      if (response.body) await response.body.cancel().catch(() => {});
    } catch (err) {
      error = err.name === 'TimeoutError' || err.name === 'AbortError' ? 'Request timed out' : 'Network request failed';
    }
  }
  const status = code === null ? 'DOWN' : classify(code);
  return { status, code, latency: Math.round(performance.now() - started), error: error || (status === 'DOWN' ? `HTTP ${code}` : ''), checkedAt: new Date() };
}
