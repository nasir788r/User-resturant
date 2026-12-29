import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { createComplaint, getMyComplaintById, getMyComplaints } from '../controllers/complaint.controller.js';

const router = Router();
router.use(authenticate);
router.get('/my', getMyComplaints);
router.get('/:id', getMyComplaintById);
router.post('/', createComplaint);
export default router;
