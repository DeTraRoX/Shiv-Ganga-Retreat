import { Router } from 'express';
import { getDashboardStats, getRecentBookings } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/recent-bookings', getRecentBookings);

export default router;
