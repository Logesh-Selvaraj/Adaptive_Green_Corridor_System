import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  totalEmergencies: {
    type: Number,
    default: 0
  },
  avgResponseTime: {
    type: Number,
    default: 0
  },
  activeAmbulances: {
    type: Number,
    default: 0
  },
  successRate: {
    type: Number,
    default: 0
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const Analytics = mongoose.model('Analytics', analyticsSchema);
export default Analytics;
