import TrafficSignal from '../models/TrafficSignal.js';
import mongoose from 'mongoose';

// @desc    Get all traffic signals
// @route   GET /api/signals
// @access  Protected
export const getSignals = async (req, res) => {
  try {
    const signals = await TrafficSignal.find({});
    res.json(signals);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update signal status
// @route   PUT /api/signals/:id
// @access  Protected
export const updateSignal = async (req, res) => {
  const { status, timer } = req.body;

  try {
    const signal = await TrafficSignal.findById(req.params.id);

    if (signal) {
      signal.status = status || signal.status;
      signal.timer = timer !== undefined ? timer : signal.timer;

      const updatedSignal = await signal.save();

      // Emit socket event for real-time update
      const io = req.app.get('socketio');
      io.emit('signalUpdate', updatedSignal);

      res.json(updatedSignal);
    } else {
      res.status(404).json({ message: 'Signal not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
