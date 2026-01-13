import express from 'express';
import {
  createReservation,
  getAllReservations,
  getReservationById,
  getReservationsByEmail,
  cancelReservation,
  deleteReservation,
} from '../controllers/reservationController';

const router = express.Router();

router
  .route('/')
  .get(getAllReservations)
  .post(createReservation);

router
  .route('/user/:email')
  .get(getReservationsByEmail);

router
  .route('/:id')
  .get(getReservationById)
  .delete(deleteReservation);

router
  .route('/:id/cancel')
  .put(cancelReservation);

export default router;