import { Router } from 'express';
import {
  addFavorite,
  createAddress,
  deleteAddress,
  getAddresses,
  getFavorites,
  getPaymentHistory,
  getCustomerHistory,
  createCustomerReview,
  getMyCustomerReviews,
  removeFavorite,
  updateProfile,
} from '../controllers/customer.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.patch('/profile', updateProfile);
router.get('/addresses', getAddresses);
router.post('/addresses', createAddress);
router.delete('/addresses/:id', deleteAddress);
router.get('/favorites', getFavorites);
router.post('/favorites', addFavorite);
router.delete('/favorites/:productId', removeFavorite);
router.get('/payments', getPaymentHistory);
router.get('/history', getCustomerHistory);
router.get('/reviews', getMyCustomerReviews);
router.post('/reviews', createCustomerReview);

export default router;
