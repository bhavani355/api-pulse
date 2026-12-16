export async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers }, signal: AbortSignal.timeout(15000) });
  if (response.status === 204) return null;
  let data;
  try { data = await response.json(); } catch { throw new Error('Backend returned an invalid response. Is it running?'); }
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
export const api = {
  list: () => request('/endpoints'), config: () => request('/config'),
  add: data => request('/endpoints', { method: 'POST', body: JSON.stringify(data) }),
  edit: (id, data) => request(`/endpoints/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: id => request(`/endpoints/${id}`, { method: 'DELETE' }),
  check: id => request(`/endpoints/${id}/check`, { method: 'POST' }),
  toggleDemo: down => request('/demo', { method: 'PUT', body: JSON.stringify({ down }) })
};
