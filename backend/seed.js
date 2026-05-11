import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from './models/Admin.js';
import Ambulance from './models/Ambulance.js';
import TrafficSignal from './models/TrafficSignal.js';
import Analytics from './models/Analytics.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/adaptive-green-corridor';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Admin.deleteMany({});
    await Ambulance.deleteMany({});
    await TrafficSignal.deleteMany({});
    await Analytics.deleteMany({});

    // Create Admin
    await Admin.create({
      username: 'admin',
      email: 'admin@agcs.com',
      password: 'admin123'
    });
    console.log('Admin created');

    // Create Ambulances
    await Ambulance.insertMany([
      { vehicleId: 'KA-01-AB-1234', driverName: 'John Doe', status: 'emergency', currentLocation: { lat: 11.0168, lng: 76.9558 }, destination: { lat: 11.0250, lng: 76.9750 } },
      { vehicleId: 'KA-03-CD-5678', driverName: 'Jane Smith', status: 'idle', currentLocation: { lat: 11.0185, lng: 76.9600 } },
      { vehicleId: 'KA-05-EF-9012', driverName: 'Bob Wilson', status: 'idle', currentLocation: { lat: 11.0200, lng: 76.9650 } }
    ]);
    // Create Signals in Coimbatore
    const signals = [
      { signalId: 'SIG-01', locationName: 'GH Junction (Hospital)', status: 'RED', timer: 30, coordinates: { lat: 11.0018, lng: 76.9616 } },
      { signalId: 'SIG-02', locationName: 'Railway Station Rd', status: 'GREEN', timer: 45, coordinates: { lat: 11.0055, lng: 76.9640 } },
      { signalId: 'SIG-03', locationName: 'Avinashi Rd (LICI)', status: 'RED', timer: 20, coordinates: { lat: 11.0110, lng: 76.9700 } },
      { signalId: 'SIG-04', locationName: 'Anna Salai Junction', status: 'GREEN', timer: 35, coordinates: { lat: 11.0150, lng: 76.9750 } },
      { signalId: 'SIG-05', locationName: 'Gandhipuram Signal', status: 'RED', timer: 50, coordinates: { lat: 11.0180, lng: 76.9800 } },
      { signalId: 'SIG-06', locationName: 'Lakshmi Mill Junction', status: 'GREEN', timer: 40, coordinates: { lat: 11.0220, lng: 76.9850 } },
      { signalId: 'SIG-07', locationName: 'Peelamedu Main Rd', status: 'RED', timer: 30, coordinates: { lat: 11.0260, lng: 76.9900 } },
      { signalId: 'SIG-08', locationName: 'PSG Tech Junction', status: 'GREEN', timer: 30, coordinates: { lat: 11.0300, lng: 77.0000 } },
      { signalId: 'SIG-09', locationName: 'Airport Road', status: 'RED', timer: 45, coordinates: { lat: 11.0350, lng: 77.0100 } },
      { signalId: 'SIG-10', locationName: 'Sitra Junction', status: 'GREEN', timer: 60, coordinates: { lat: 11.0400, lng: 77.0200 } },
      { signalId: 'SIG-11', locationName: 'Codissia Link Rd', status: 'RED', timer: 30, coordinates: { lat: 11.0450, lng: 77.0300 } },
      { signalId: 'SIG-12', locationName: 'Saravanampatti Rd', status: 'GREEN', timer: 40, coordinates: { lat: 11.0500, lng: 77.0400 } },
    ];
    await TrafficSignal.insertMany(signals);
    console.log('12 Traffic Signals created in Coimbatore');

    // Create Ambulance starting at GH Coimbatore
    await Ambulance.create({
      vehicleId: 'AMB-101',
      status: 'emergency',
      currentLocation: { lat: 11.0018, lng: 76.9616 }, // Coimbatore GH
      destination: { lat: 11.0500, lng: 77.0400 },     // Saravanampatti
      eta: '12 min'
    });
    console.log('Ambulance created at Coimbatore GH');

    // Create Analytics
    await Analytics.create({
      totalEmergencies: 156,
      avgResponseTime: 4.2,
      activeAmbulances: 3,
      successRate: 98.5
    });
    console.log('Analytics created');

    console.log('Seeding complete!');
    process.exit();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
