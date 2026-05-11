import express from 'express';
import { getSignals, updateSignal } from '../controllers/trafficSignalController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getSignals);

router.route('/:id')
  .put(protect, updateSignal);

export default router;
