import { Router } from 'express';
import { createOrder, getDeliveryQuote, getMyOrders, getMyOrderById } from './order.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.post('/delivery-quote', authenticate, getDeliveryQuote);
router.post('/', authenticate, createOrder);
router.get('/my', authenticate, getMyOrders);
router.get('/my/:id', authenticate, getMyOrderById);

export default router;
