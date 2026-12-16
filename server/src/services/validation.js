export class AppError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const DEMO_URL = 'demo://service';
export function validateTarget(value, allowedOrigins) {
  if (typeof value !== 'string' || value.length > 500) throw new AppError(400, 'Enter a valid target URL.');
  const input = value.trim();
  if (input === DEMO_URL) return input;
  let url;
  try { url = new URL(input); } catch { throw new AppError(400, 'Enter a valid HTTPS URL.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.hash || !allowedOrigins.includes(url.origin)) {
    throw new AppError(400, 'Target must be an approved HTTPS origin (no credentials or fragment).');
  }
  return url.href;
}

export function validateInput(body, allowedOrigins, editing = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AppError(400, 'Invalid request body.');
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 80) throw new AppError(400, 'Name must contain 1–80 characters.');
  if (!Number.isInteger(body.interval) || body.interval < 30 || body.interval > 3600) {
    throw new AppError(400, 'Interval must be a whole number from 30 to 3600 seconds.');
  }
  if (editing && Object.hasOwn(body, 'url')) throw new AppError(400, 'Target URL cannot be edited. Add a new monitor instead.');
  return editing ? { name, interval: body.interval } : { name, interval: body.interval, url: validateTarget(body.url, allowedOrigins) };
}
