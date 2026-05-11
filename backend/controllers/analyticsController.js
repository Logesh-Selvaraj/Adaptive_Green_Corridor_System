import Analytics from '../models/Analytics.js';
import Ambulance from '../models/Ambulance.js';
import EmergencyAlert from '../models/EmergencyAlert.js';
import mongoose from 'mongoose';

// @desc    Get dashboard analytics
// @route   GET /api/analytics
// @access  Protected
export const getAnalytics = async (req, res) => {
  try {
    // In a real app, this would be computed from multiple sources
    // For now, we'll fetch the latest record or create a dummy one
    let analytics = await Analytics.findOne().sort({ createdAt: -1 });

    if (!analytics) {
      // Create initial dummy data if none exists
      analytics = await Analytics.create({
        totalEmergencies: 156,
        avgResponseTime: 4.2,
        activeAmbulances: 3,
        successRate: 98.5
      });
    }

    // Dynamic counts
    const activeAmbs = await Ambulance.countDocuments({ status: 'emergency' });
    const totalAlts = await EmergencyAlert.countDocuments({});

    res.json({
      ...analytics._doc,
      activeAmbulances: activeAmbs || analytics.activeAmbulances,
      totalEmergencies: totalAlts || analytics.totalEmergencies
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
