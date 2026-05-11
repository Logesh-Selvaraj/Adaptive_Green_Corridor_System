import mongoose from 'mongoose';

const ambulanceSchema = new mongoose.Schema({
  vehicleId: {
    type: String,
    required: true,
    unique: true
  },
  driverName: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['idle', 'active', 'emergency'],
    default: 'idle'
  },
  currentLocation: {
    lat: Number,
    lng: Number
  },
  destination: {
    lat: Number,
    lng: Number
  },
  path: [{
    lat: Number,
    lng: Number
  }],
  currentPathIndex: {
    type: Number,
    default: 0
  },
  eta: {
    type: String,
    default: 'N/A'
  }
}, {
  timestamps: true
});

const Ambulance = mongoose.model('Ambulance', ambulanceSchema);
export default Ambulance;
