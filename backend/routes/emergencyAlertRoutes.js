import express from 'express';
import { getAlerts, createAlert, resolveAlert } from '../controllers/emergencyAlertController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getAlerts)
  .post(protect, createAlert);

router.route('/:id/resolve')
  .put(protect, resolveAlert);

export default router;
