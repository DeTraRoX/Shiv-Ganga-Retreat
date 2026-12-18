import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  createBooking,
  getBookingById,
  getBookingByBookingId,
  lookupGuestBooking,
  cancelBooking,
  checkAvailability,
  updateBookingStatus,
  reassignRooms,
  getAllBookings,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';
import { protectGuestOrAdmin } from '../middleware/security.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const lookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Too many lookup or cancellation attempts. Please wait 15 minutes.',
  },
});

router.get('/availability/check', checkAvailability);

router.post(
  '/lookup',
  lookupLimiter,
  [
    body('bookingId').notEmpty().withMessage('Booking ID is required'),
    body('contact').notEmpty().withMessage('Email or phone is required'),
    validate,
  ],
  lookupGuestBooking
);
router.get('/lookup', lookupLimiter, lookupGuestBooking);

router.post(
  '/',
  [
    body('roomId').notEmpty().withMessage('Room is required'),
    body('guestName').notEmpty().withMessage('Guest name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').notEmpty().withMessage('Phone is required'),
    body('checkIn').isISO8601().withMessage('Valid check-in date is required'),
    body('checkOut').isISO8601().withMessage('Valid check-out date is required'),
    body('guests').isInt({ min: 1 }).withMessage('Guests is required'),
    body('numberOfRooms').isInt({ min: 1 }).withMessage('Number of rooms is required'),
    validate,
  ],
  createBooking
);

router.get('/ref/:bookingId', protectGuestOrAdmin, getBookingByBookingId);
router.post('/:id/cancel', lookupLimiter, protectGuestOrAdmin, cancelBooking);
router.get('/', protect, authorize('admin'), getAllBookings);
router.patch('/:id/status', protect, authorize('admin'), updateBookingStatus);
router.patch('/:id/reassign-rooms', protect, authorize('admin'), reassignRooms);
router.get('/:id', protectGuestOrAdmin, getBookingById);

export default router;
