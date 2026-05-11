import axios from 'axios';
import Ambulance from '../models/Ambulance.js';
import TrafficSignal from '../models/TrafficSignal.js';

// Helper to decode Google Maps polyline
const decodePolyline = (encoded) => {
  let points = [];
  let index = 0, len = encoded.length;
  let lat = 0, lng = 0;
  while (index < len) {
    let b, shift = 0, result = 0;
    do {
      b = encoded.charAt(index++).charCodeAt(0) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    let dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lat += dlat;
    shift = 0;
    result = 0;
    do {
      b = encoded.charAt(index++).charCodeAt(0) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    let dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lng += dlng;
    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
};

export const startSimulation = (io) => {
  console.log('Starting real-time road-following simulation...');

  // Simulate ambulance movement and Smart Signal Automation
  setInterval(async () => {
    try {
      const activeAmbulances = await Ambulance.find({ status: 'emergency' });
      const signals = await TrafficSignal.find({});
      
      // Smart Signal Automation Logic
      for (const sig of signals) {
        let isNeededByAmbulance = false;
        
        for (const amb of activeAmbulances) {
          const dist = Math.sqrt(
            Math.pow(sig.coordinates.lat - amb.currentLocation.lat, 2) + 
            Math.pow(sig.coordinates.lng - amb.currentLocation.lng, 2)
          );
          
          if (dist < 0.008) { // Proximity threshold (~800m)
            isNeededByAmbulance = true;
            break;
          }
        }

        if (isNeededByAmbulance && sig.status !== 'OVERRIDE') {
          console.log(`🚥 SMART AUTO-OVERRIDE: Clearing intersection at ${sig.locationName}`);
          sig.status = 'OVERRIDE';
          sig.timer = 0;
          const updatedSig = await sig.save();
          io.emit('signalUpdate', updatedSig);

          // Update analytics
          const Analytics = (await import('../models/Analytics.js')).default;
          const analytics = await Analytics.findOne().sort({ createdAt: -1 });
          if (analytics) {
            analytics.totalEmergencies += 1;
            await analytics.save();
            io.emit('analyticsUpdate', analytics);
          }
        } else if (!isNeededByAmbulance && sig.status === 'OVERRIDE') {
          console.log(`🚥 RESET: Returning ${sig.locationName} to normal traffic cycle`);
          sig.status = 'GREEN';
          sig.timer = 30;
          const updatedSig = await sig.save();
          io.emit('signalUpdate', updatedSig);
        }
      }

      for (const amb of activeAmbulances) {
        // If no path is generated, fetch it from Google Directions API
        if ((!amb.path || amb.path.length === 0) && amb.destination) {
          console.log(`🗺️  Fetching road route for ${amb.vehicleId}...`);
          try {
            const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${amb.currentLocation.lat},${amb.currentLocation.lng}&destination=${amb.destination.lat},${amb.destination.lng}&key=${process.env.GOOGLE_MAPS_API_KEY}`;
            const { data } = await axios.get(url);
            
            if (data.routes && data.routes.length > 0) {
              const points = decodePolyline(data.routes[0].overview_polyline.points);
              amb.path = points;
              amb.currentPathIndex = 0;
              console.log(`✅ Road route established for ${amb.vehicleId} (${points.length} nodes)`);
            }
          } catch (err) {
            console.error('Error fetching directions:', err.message);
          }
        }

        if (amb.path && amb.path.length > 0 && amb.currentPathIndex < amb.path.length) {
          const nextPoint = amb.path[amb.currentPathIndex];
          
          // Find nearest signal to check status
          const nearestSignal = signals.reduce((prev, curr) => {
            const prevDist = Math.abs(prev.coordinates.lat - amb.currentLocation.lat) + Math.abs(prev.coordinates.lng - amb.currentLocation.lng);
            const currDist = Math.abs(curr.coordinates.lat - amb.currentLocation.lat) + Math.abs(curr.coordinates.lng - amb.currentLocation.lng);
            return currDist < prevDist ? curr : prev;
          });

          const distToSignal = Math.abs(nearestSignal.coordinates.lat - amb.currentLocation.lat) + Math.abs(nearestSignal.coordinates.lng - amb.currentLocation.lng);
          
          // Move to next point in path
          // If signal is RED and close, wait or slow down
          if (distToSignal < 0.001 && nearestSignal.status === 'RED') {
            // Stay at current location
            console.log(`🛑 ${amb.vehicleId} waiting at RED signal: ${nearestSignal.locationName}`);
          } else {
            amb.currentLocation = nextPoint;
            amb.currentPathIndex += 1;
          }

          // Update ETA
          const remainingNodes = amb.path.length - amb.currentPathIndex;
          const etaSecs = remainingNodes * 1.5; // Roughly 1.5s per node
          amb.eta = etaSecs > 60 ? `${Math.ceil(etaSecs / 60)} min` : `${etaSecs} sec`;
          
          if (amb.currentPathIndex >= amb.path.length - 1) {
            amb.status = 'idle';
            amb.eta = 'Arrived';
            amb.path = [];
          }

          const updatedAmb = await amb.save();
          io.emit('ambulanceUpdate', updatedAmb);
        }
      }
    } catch (error) {
      console.error('Simulation error:', error);
    }
  }, 1500);

  // Simulate signal changes every 10 seconds
  setInterval(async () => {
    try {
      const signals = await TrafficSignal.find({ status: { $ne: 'OVERRIDE' } });
      
      for (const sig of signals) {
        const statuses = ['RED', 'GREEN', 'AMBER'];
        const nextStatus = statuses[(statuses.indexOf(sig.status) + 1) % statuses.length];
        
        sig.status = nextStatus;
        sig.timer = Math.floor(Math.random() * 60);
        
        const updatedSig = await sig.save();
        io.emit('signalUpdate', updatedSig);
      }
    } catch (error) {
      console.error('Signal simulation error:', error);
    }
  }, 10000);
};
