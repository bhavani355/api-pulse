import { Router } from 'express';
import mongoose from 'mongoose';
import Endpoint from '../models/Endpoint.js';
import { AppError, validateInput } from '../services/validation.js';
import { uptime } from '../services/transitions.js';

const serialize = endpoint => { const obj = endpoint.toObject(); return { ...obj, uptime: uptime(obj) }; };
export function endpointRoutes(monitor, allowedOrigins) {
  const router = Router();
  router.param('id', (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) return next(new AppError(400, 'Invalid monitor ID.'));
    next();
  });
  router.get('/', async (req, res) => {
    const endpoints = await Endpoint.find().sort({ createdAt: -1 });
    res.json(endpoints.map(serialize));
  });
  router.post('/', async (req, res) => {
    const data = validateInput(req.body, allowedOrigins);
    if (await Endpoint.countDocuments() >= 25) throw new AppError(400, 'The local demo supports up to 25 monitors.');
    res.status(201).json(serialize(await Endpoint.create(data)));
  });
  router.patch('/:id', async (req, res) => {
    const data = validateInput(req.body, allowedOrigins, true);
    if (monitor.isBusy(req.params.id)) throw new AppError(409, 'Wait for the running check to finish.');
    const endpoint = await Endpoint.findById(req.params.id);
    if (!endpoint) throw new AppError(404, 'Monitor not found.');
    Object.assign(endpoint, data);
    await endpoint.save();
    res.json(serialize(endpoint));
  });
  router.delete('/:id', async (req, res) => {
    if (monitor.isBusy(req.params.id)) throw new AppError(409, 'Wait for the running check to finish.');
    if (!await Endpoint.findByIdAndDelete(req.params.id)) throw new AppError(404, 'Monitor not found.');
    res.status(204).end();
  });
  router.post('/:id/check', async (req, res) => res.json(serialize(await monitor.check(req.params.id))));
  return router;
}
