import mongoose from 'mongoose';

const trafficSignalSchema = new mongoose.Schema({
  signalId: {
    type: String,
    required: true,
    unique: true
  },
  locationName: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['RED', 'GREEN', 'AMBER', 'OVERRIDE'],
    default: 'RED'
  },
  timer: {
    type: Number,
    default: 0
  },
  coordinates: {
    lat: Number,
    lng: Number
  }
}, {
  timestamps: true
});

const TrafficSignal = mongoose.model('TrafficSignal', trafficSignalSchema);
export default TrafficSignal;
