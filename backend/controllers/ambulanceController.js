import Ambulance from '../models/Ambulance.js';
import mongoose from 'mongoose';

// @desc    Get all ambulances
// @route   GET /api/ambulances
// @access  Protected
export const getAmbulances = async (req, res) => {
  try {
    const ambulances = await Ambulance.find({});
    res.json(ambulances);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update ambulance location/status
// @route   PUT /api/ambulances/:id
// @access  Protected
export const updateAmbulance = async (req, res) => {
  const { status, currentLocation, destination } = req.body;

  try {
    const ambulance = await Ambulance.findById(req.params.id);

    if (ambulance) {
      ambulance.status = status || ambulance.status;
      ambulance.currentLocation = currentLocation || ambulance.currentLocation;
      ambulance.destination = destination || ambulance.destination;

      const updatedAmbulance = await ambulance.save();
      
      // Emit socket event for real-time update
      const io = req.app.get('socketio');
      io.emit('ambulanceUpdate', updatedAmbulance);

      res.json(updatedAmbulance);
    } else {
      res.status(404).json({ message: 'Ambulance not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Register a new ambulance
// @route   POST /api/ambulances
// @access  Protected
export const registerAmbulance = async (req, res) => {
  const { vehicleId, driverName, currentLocation } = req.body;

  try {
    const ambulance = await Ambulance.create({
      vehicleId,
      driverName,
      currentLocation
    });

    res.status(201).json(ambulance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
