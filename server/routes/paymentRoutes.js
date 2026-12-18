import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  verifyPayment,
  simulateDemoPayment,
  handleRazorpayWebhook,
  handlePaymentFailure,
  refundPayment,
  getAllPayments,
  getRazorpayKey,
  getPaymentConfig,
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { protectGuestOrAdmin } from '../middleware/security.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/key', getRazorpayKey);
router.get('/config', getPaymentConfig);

router.post(
  '/create-order',
  protectGuestOrAdmin,
  [body('bookingId').notEmpty().withMessage('Booking ID is required'), validate],
  createOrder
);

router.post(
  '/verify',
  protectGuestOrAdmin,
  [
    body('razorpay_order_id').notEmpty(),
    body('razorpay_payment_id').notEmpty(),
    body('razorpay_signature').notEmpty(),
    body('bookingId').notEmpty(),
    validate,
  ],
  verifyPayment
);

router.post(
  '/demo-complete',
  protectGuestOrAdmin,
  [body('orderId').notEmpty(), body('bookingId').notEmpty(), validate],
  simulateDemoPayment
);

router.post('/webhook', handleRazorpayWebhook);
router.post('/failure', protectGuestOrAdmin, handlePaymentFailure);
router.post('/:id/refund', protect, authorize('admin'), refundPayment);
router.get('/', protect, authorize('admin'), getAllPayments);

export default router;
