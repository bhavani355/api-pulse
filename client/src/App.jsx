import React, { useEffect, useRef, useState } from 'react';
import { api } from './api.js';
const emptyForm = { name: '', url: '', interval: 60 };
const date = value => value ? new Date(value).toLocaleString() : '—';
const ms = value => value == null ? '—' : `${value} ms`;
const percent = value => value == null ? '—' : `${value}%`;
const timestampMs = value => {
  if (!value) return null;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
};
const formatDuration = milliseconds => {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) return '—';
  const totalSeconds = Math.floor(milliseconds / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours < 24) return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return remainingHours ? `${days}d ${remainingHours}h` : `${days}d`;
};
const incidentDuration = (incident, now) => {
  const started = timestampMs(incident?.startedAt);
  if (started === null) return '—';
  const end = incident.resolvedAt ? timestampMs(incident.resolvedAt) : now;
  if (!Number.isFinite(end)) return '—';
  return formatDuration(end - started);
};
const statusSymbol = status => status === 'UP' || status === 'RESOLVED' ? '✓' : status === 'DOWN' || status === 'OPEN' ? '!' : '•';
const badge = status => <span className={`badge ${status.toLowerCase()}`} role="status" aria-label={`Status: ${status}`}><span className="status-symbol" aria-hidden="true">{statusSymbol(status)}</span>{status}</span>;

function Stat({ title, value, detail }) {
  return <article className="stat"><span>{title}</span><strong>{value}</strong><small>{detail}</small></article>;
}
function LatencyChart({ history }) {
  const rows = history.slice(-20);
  if (!rows.length) return <div className="state chart-empty"><strong>No latency data</strong><p>Run a health check to see response times.</p></div>;
  const max = Math.max(1, ...rows.map(r => r.latency));
  return <><div className="chart" role="img" aria-label="Response time bar chart, latest twenty checks">{rows.map((r, i) => <div key={i} className="bar-slot" title={`${date(r.checkedAt)}: ${r.latency} ms, ${r.status}`}><div className={`bar ${r.status.toLowerCase()}`} style={{ height: `${Math.max(4, 100 * r.latency / max)}%` }}/></div>)}</div><div className="chart-label"><span>Older</span><span>Peak {max} ms · Latest</span></div></>;
}
function MonitorForm({ form, setForm, editId, busy, submit, cancel, origins }) {
  return <form className="form" onSubmit={submit}>
    <h2>{editId ? 'Edit monitor' : 'Add a monitor'}</h2>
    <label>Monitor name<input required maxLength={80} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Demo service"/></label>
    <label>Target URL<input required maxLength={500} disabled={!!editId} value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://… or demo://service"/></label>
    <label>Check interval (seconds)<input type="number" required min={30} max={3600} step={1} value={form.interval} onChange={e => setForm({ ...form, interval: e.target.value })}/></label>
    <p className="hint">Approved origins: {origins.join(', ') || 'none configured'}. The simulated target is demo://service.</p>
    <div className="actions"><button className="primary" disabled={busy}>{editId ? 'Save changes' : 'Create monitor'}</button>{editId ? <button type="button" onClick={cancel}>Cancel</button> : <button type="button" disabled={busy} onClick={() => setForm({ name: 'Demo service', url: 'demo://service', interval: 60 })}>Use demo target</button>}</div>
  </form>;
}
export default function App() {
  const [endpoints, setEndpoints] = useState([]), [config, setConfig] = useState({ allowedOrigins: [], demoDown: false });
  const [form, setForm] = useState(emptyForm), [editId, setEditId] = useState(null), [selectedId, setSelectedId] = useState(null);
  const [query, setQuery] = useState(''), [filter, setFilter] = useState('ALL'), [busy, setBusy] = useState(''), [error, setError] = useState(''), [notice, setNotice] = useState(''), [loading, setLoading] = useState(true), [connectionError, setConnectionError] = useState('');
  const [now, setNow] = useState(Date.now());
  const sequence = useRef(0);
  async function refresh() {
    const id = ++sequence.current;
    try {
      const [items, settings] = await Promise.all([api.list(), api.config()]);
      if (id !== sequence.current) return;
      setEndpoints(items); setConfig(settings); setNow(Date.now()); setConnectionError('');
    } catch (err) { if (id === sequence.current) setConnectionError(err.message); }
    finally { if (id === sequence.current) setLoading(false); }
  }
  useEffect(() => { void refresh(); const timer = setInterval(refresh, 5000); return () => { clearInterval(timer); sequence.current++; }; }, []);
  async function act(label, operation, success) {
    setBusy(label); setError(''); setNotice('');
    try { await operation(); await refresh(); setNotice(success); }
    catch (err) { setError(err.message); }
    finally { setBusy(''); }
  }
  function submit(event) {
    event.preventDefault();
    void act('save', async () => {
      const data = { name: form.name, interval: Number(form.interval) };
      const item = editId ? await api.edit(editId, data) : await api.add({ ...data, url: form.url });
      setSelectedId(item._id); setEditId(null); setForm(emptyForm);
    }, editId ? 'Monitor updated.' : 'Monitor created. Automatic checks will begin shortly.');
  }
  function edit(item) { setEditId(item._id); setForm({ name: item.name, url: item.url, interval: item.interval }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function remove(item) { if (window.confirm(`Delete ${item.name} and all its history?`)) void act('delete', async () => { await api.remove(item._id); if (editId === item._id) { setEditId(null); setForm(emptyForm); } if (selectedId === item._id) setSelectedId(null); }, 'Monitor deleted.'); }
  const selected = endpoints.find(e => e._id === selectedId) || endpoints[0];
  const visible = endpoints.filter(e => (filter === 'ALL' || e.status === filter) && `${e.name} ${e.url}`.toLowerCase().includes(query.toLowerCase()));
  const checks = endpoints.reduce((s, e) => s + e.totalChecks, 0), successes = endpoints.reduce((s, e) => s + e.successfulChecks, 0);
  const incidents = endpoints.flatMap(e => e.incidents.map(i => ({ ...i, name: e.name }))).sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
  return <main className="shell">
    <header><div className="brand"><div className="logo" aria-hidden="true">⌁</div><div><h1>API Pulse<span>.</span></h1><p>Health monitoring & incident management</p></div></div><div className="live" role="status"><span className="dot" aria-hidden="true"/> Auto-refresh · 5s</div></header>
    <section className="intro"><div><div className="eyebrow">OPERATIONS / OVERVIEW</div><h2>Service health at a glance</h2><p>Observe availability, response times and recovery in one workspace.</p></div><button type="button" className="refresh-button" disabled={!!busy} aria-label="Refresh dashboard" onClick={refresh}><span aria-hidden="true">↻</span> Refresh</button></section>
    {connectionError && <div role="alert" className="message error">Connection: {connectionError}</div>}{error && <div role="alert" className="message error">{error}</div>}{notice && <div role="status" aria-live="polite" className="message notice">{notice}</div>}
    <section className="stats"><Stat title="Monitors" value={endpoints.length} detail="Registered endpoints"/><Stat title="Operational" value={endpoints.filter(e => e.status === 'UP').length} detail="Currently UP"/><Stat title="Open incidents" value={incidents.filter(i => !i.resolvedAt).length} detail="Requires attention"/><Stat title="Check success rate" value={checks ? `${(successes * 100 / checks).toFixed(1)}%` : '—'} detail={`${checks} lifetime checks on current monitors`}/></section>
    <div className="layout"><section className="panel"><MonitorForm form={form} setForm={setForm} editId={editId} busy={!!busy} submit={submit} cancel={() => { setEditId(null); setForm(emptyForm); }} origins={config.allowedOrigins}/></section>
    <section className="panel demo"><div className="eyebrow">DEMONSTRATION MODE</div><h2>Simulate an outage</h2><p>Create a monitor with <code>demo://service</code>, then switch the simulated service down or up. Click Check now to see incidents open and resolve.</p><div className="actions">{badge(config.demoDown ? 'DOWN' : 'UP')}<button disabled={!!busy} onClick={() => void act('demo', () => api.toggleDemo(!config.demoDown), 'Demo state changed. Run a check to observe it.')}>{config.demoDown ? 'Restore demo service' : 'Simulate outage'}</button></div><p className="hint">Simulation only; public approved HTTPS targets use real HTTP requests.</p></section></div>
    <section className="panel"><div className="section-head"><div><h2>Endpoint monitors</h2><p className="muted">Select a monitor to inspect its performance.</p></div><div className="filters"><input aria-label="Search monitors" placeholder="Search monitors…" value={query} onChange={e => setQuery(e.target.value)}/><select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}>{['ALL','UP','DOWN','PENDING'].map(s => <option key={s}>{s}</option>)}</select></div></div>
      {loading ? <div className="state loading-state" role="status" aria-live="polite"><span className="spinner" aria-hidden="true"/><strong>Loading monitors…</strong></div> : !visible.length ? <div className="state empty-state"><strong>{endpoints.length ? 'No monitors match your view' : 'No monitors yet'}</strong><p>{endpoints.length ? 'Clear the search or change the status filter.' : 'Add a monitor to start tracking service health.'}</p></div> : <div className="table-wrap"><table><thead><tr><th>Monitor</th><th>Status</th><th>Latency</th><th>Success rate</th><th>Actions</th></tr></thead><tbody>{visible.map(e => <tr key={e._id} className={selected?._id === e._id ? 'selected' : ''}><td data-label="Monitor"><button type="button" className="link" aria-label={`Inspect ${e.name}`} onClick={() => setSelectedId(e._id)}>{e.name}</button><small className="url">{e.url}</small></td><td data-label="Status">{badge(e.status)}</td><td data-label="Latency">{ms(e.lastLatency)}</td><td data-label="Success rate">{percent(e.uptime)}</td><td data-label="Actions"><div className="actions"><button type="button" disabled={!!busy} aria-label={`Check ${e.name} now`} onClick={() => void act('check', async () => { await api.check(e._id); setSelectedId(e._id); }, 'Health check completed.')}>Check now</button><button type="button" disabled={!!busy} aria-label={`Edit ${e.name}`} onClick={() => edit(e)}>Edit</button><button type="button" className="danger" disabled={!!busy} aria-label={`Delete ${e.name}`} onClick={() => remove(e)}>Delete</button></div></td></tr>)}</tbody></table></div>}
    </section>
    <div className="layout equal"><section className="panel"><h2>Response time {selected ? `· ${selected.name}` : ''}</h2><p className="muted">Latest 20 checks · Last checked: {date(selected?.lastCheckedAt)}</p><LatencyChart history={selected?.history || []}/></section><section className="panel"><h2>Check history</h2>{selected?.history.length ? <div className="table-wrap"><table><thead><tr><th>Time</th><th>Status</th><th>HTTP</th><th>Latency</th></tr></thead><tbody>{selected.history.slice(-8).reverse().map((r,i) => <tr key={i} title={r.error}><td data-label="Time">{date(r.checkedAt)}</td><td data-label="Status">{badge(r.status)}</td><td data-label="HTTP">{r.code ?? '—'}</td><td data-label="Latency">{ms(r.latency)}</td></tr>)}</tbody></table></div> : <div className="state compact-state"><strong>No checks recorded yet</strong><p>Run a manual check or wait for the next scheduled check.</p></div>}</section></div>
    <section className="panel"><h2>Incident timeline</h2><p className="muted">A failed check opens an incident; the next successful check resolves it.</p>{incidents.length ? <div className="table-wrap"><table><thead><tr><th>Monitor</th><th>Status</th><th>Reason</th><th>Started</th><th>Resolved</th><th>Duration</th></tr></thead><tbody>{incidents.map(i => <tr key={i._id}><td data-label="Monitor">{i.name}</td><td data-label="Status">{badge(i.resolvedAt ? 'RESOLVED' : 'OPEN')}</td><td data-label="Reason">{i.reason}</td><td data-label="Started">{date(i.startedAt)}</td><td data-label="Resolved">{date(i.resolvedAt)}</td><td data-label="Duration"><span className={i.resolvedAt ? 'duration resolved-duration' : 'duration open-duration'}>{incidentDuration(i, now)}</span></td></tr>)}</tbody></table></div> : <div className="state compact-state"><strong>No incidents recorded</strong><p>Service failures that occur will appear here.</p></div>}</section>
    <footer>API Pulse · Local MERN demonstration · Success rate is check-based, not time-weighted uptime.</footer>
  </main>;
}
