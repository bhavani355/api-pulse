// Pure business logic: the caller persists the returned state in a single document.
export function applyResult(endpoint, result) {
  endpoint.totalChecks += 1;
  if (result.status === 'UP') endpoint.successfulChecks += 1;
  endpoint.status = result.status;
  endpoint.lastCheckedAt = result.checkedAt;
  endpoint.lastLatency = result.latency;
  endpoint.history.push(result);
  if (endpoint.history.length > 100) endpoint.history.splice(0, endpoint.history.length - 100);
  const open = endpoint.incidents.find(incident => !incident.resolvedAt);
  if (result.status === 'DOWN' && !open) {
    endpoint.incidents.push({ startedAt: result.checkedAt, reason: result.error || 'Health check failed', resolvedAt: null });
    if (endpoint.incidents.length > 100) endpoint.incidents.splice(0, endpoint.incidents.length - 100);
  } else if (result.status === 'UP' && open) {
    open.resolvedAt = result.checkedAt;
  }
  return endpoint;
}

export function uptime(endpoint) {
  return endpoint.totalChecks ? Number((100 * endpoint.successfulChecks / endpoint.totalChecks).toFixed(1)) : null;
}
