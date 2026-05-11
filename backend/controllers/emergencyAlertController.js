import EmergencyAlert from '../models/EmergencyAlert.js';
import mongoose from 'mongoose';

// @desc    Get all alerts
// @route   GET /api/alerts
// @access  Protected
export const getAlerts = async (req, res) => {
  try {
    const alerts = await EmergencyAlert.find({}).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create new alert
// @route   POST /api/alerts
// @access  Protected
export const createAlert = async (req, res) => {
  const { vehicleId, location, priority } = req.body;

  try {
    const alertId = `ALT-${Math.floor(100 + Math.random() * 900)}`;
    const alert = await EmergencyAlert.create({
      alertId,
      vehicleId,
      location,
      priority
    });

    // Emit socket event for real-time notification
    const io = req.app.get('socketio');
    io.emit('newAlert', alert);

    res.status(201).json(alert);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Resolve alert
// @route   PUT /api/alerts/:id/resolve
// @access  Protected
export const resolveAlert = async (req, res) => {
  try {
    const alert = await EmergencyAlert.findById(req.params.id);

    if (alert) {
      alert.status = 'resolved';
      const updatedAlert = await alert.save();
      
      const io = req.app.get('socketio');
      io.emit('alertResolved', updatedAlert);

      res.json(updatedAlert);
    } else {
      res.status(404).json({ message: 'Alert not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
