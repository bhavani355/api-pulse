import mongoose from 'mongoose';
const { Schema } = mongoose;
const checkSchema = new Schema({
  status: { type: String, enum: ['UP', 'DOWN'], required: true },
  code: { type: Number, default: null }, latency: { type: Number, min: 0, required: true },
  error: { type: String, default: '' }, checkedAt: { type: Date, required: true }
}, { _id: false });
const incidentSchema = new Schema({
  startedAt: { type: Date, required: true }, resolvedAt: { type: Date, default: null }, reason: { type: String, required: true }
});
const endpointSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  url: { type: String, required: true, unique: true, maxlength: 500 },
  interval: { type: Number, required: true, min: 30, max: 3600 },
  status: { type: String, enum: ['PENDING', 'UP', 'DOWN'], default: 'PENDING' },
  lastCheckedAt: { type: Date, default: null }, lastLatency: { type: Number, default: null },
  totalChecks: { type: Number, default: 0 }, successfulChecks: { type: Number, default: 0 },
  history: { type: [checkSchema], default: [] }, incidents: { type: [incidentSchema], default: [] }
}, { timestamps: true, optimisticConcurrency: true });
export default mongoose.model('Endpoint', endpointSchema);
