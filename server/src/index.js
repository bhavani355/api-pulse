import express from 'express';
import mongoose from 'mongoose';
import Endpoint from './models/Endpoint.js';
import { endpointRoutes } from './routes/endpoints.js';
import { createMonitor } from './services/monitor.js';
import { AppError } from './services/validation.js';

const port = Number(process.env.PORT || 5000);
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);
if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env');
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8kb' }));
const monitor = createMonitor(allowedOrigins);
app.get('/api/health', (req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.get('/api/config', (req, res) => res.json({ allowedOrigins, demoDown: monitor.getDemo() }));
app.put('/api/demo', (req, res) => {
  if (typeof req.body?.down !== 'boolean') throw new AppError(400, 'down must be a boolean.');
  monitor.setDemo(req.body.down);
  res.json({ demoDown: monitor.getDemo() });
});
app.use('/api/endpoints', endpointRoutes(monitor, allowedOrigins));
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'This target is already monitored.' });
  if (err.name === 'VersionError') return res.status(409).json({ message: 'Monitor changed during a check. Retry.' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: 'Invalid monitor data.' });
  if (err instanceof AppError || (err.status >= 400 && err.status < 500)) return res.status(err.status).json({ message: err instanceof AppError ? err.message : 'Invalid request.' });
  console.error('Request failed:', err.name);
  res.status(500).json({ message: 'Internal server error. Check the backend terminal.' });
});

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
await Endpoint.init(); // Ensure the unique URL index exists before accepting requests.
const server = app.listen(port, '127.0.0.1', () => console.log(`API Pulse: http://localhost:${port}`));
const timer = setInterval(() => void monitor.sweep(), 5000);
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
  clearInterval(timer);
  server.close(async () => { await mongoose.disconnect(); process.exit(0); });
});
