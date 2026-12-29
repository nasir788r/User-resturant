import { Router } from 'express';
import {
  getAvailability,
  createReservation,
  getMyReservations,
  getMyReservationById,
  cancelMyReservation,
  processDemoPayment,
} from '../controllers/reservation-user.controller.js';
import {
  createRestaurantTable,
  getAdminReservations,
  getAdminTables,
  getPaymentSettings,
  updateAdminReservationStatus,
  updatePaymentSettings,
  updateRestaurantTable,
  verifyReservationPayment,
} from '../controllers/reservation-admin.controller.js';
import { getPendingReservations, receiveReservationDeposit } from '../controllers/reservation.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// ─── Public ──────────────────────────────────────────────────────────────────
router.get('/availability', getAvailability);

// ─── Customer ────────────────────────────────────────────────────────────────
router.post('/', authenticate, createReservation);
router.get('/my', authenticate, getMyReservations);
router.get('/my/:id', authenticate, getMyReservationById);
router.patch('/my/:id/cancel', authenticate, cancelMyReservation);
router.post('/my/:id/demo-payment', authenticate, processDemoPayment);

// ─── Admin / Staff ───────────────────────────────────────────────────────────
router.get('/manage/reservations', authenticate, authorize('STAFF', 'ADMIN'), getAdminReservations);
router.patch('/manage/reservations/:id/status', authenticate, authorize('STAFF', 'ADMIN'), updateAdminReservationStatus);
router.post('/manage/reservations/:id/verify-payment', authenticate, authorize('STAFF', 'ADMIN'), verifyReservationPayment);
router.get('/manage/tables', authenticate, authorize('ADMIN'), getAdminTables);
router.post('/manage/tables', authenticate, authorize('ADMIN'), createRestaurantTable);
router.patch('/manage/tables/:id', authenticate, authorize('ADMIN'), updateRestaurantTable);
router.get('/manage/payment-settings', authenticate, authorize('ADMIN'), getPaymentSettings);
router.put('/manage/payment-settings', authenticate, authorize('ADMIN'), updatePaymentSettings);
router.get('/manage/pending', authenticate, authorize('STAFF', 'ADMIN'), getPendingReservations);
router.post('/manage/:id/receive-deposit', authenticate, authorize('STAFF', 'ADMIN'), receiveReservationDeposit);

export default router;
