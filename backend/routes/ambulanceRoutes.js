import express from 'express';
import { getAmbulances, updateAmbulance, registerAmbulance } from '../controllers/ambulanceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getAmbulances)
  .post(protect, registerAmbulance);

router.route('/:id')
  .put(protect, updateAmbulance);

export default router;
