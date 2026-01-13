import express from 'express';
import {
  createReservation,
  getAllReservations,
  getReservationById,
  getReservationsByEmail,
  cancelReservation,
  deleteReservation,
} from '../controllers/reservationController';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

// Public
router.route('/').get(getAllReservations);
router.route('/:id').get(getReservationById);
router.route('/user/:email').get(getReservationsByEmail);

// Private (ต้อง login)
router.route('/').post(protect, createReservation);
router.route('/:id/cancel').put(protect, cancelReservation);

// Admin only
router.route('/:id').delete(protect, authorize('admin'), deleteReservation);

export default router;
