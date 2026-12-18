import crypto from 'crypto';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  createRazorpayOrder,
  getRazorpayKeyId,
  getRazorpayMode,
  isPaymentDemoMode,
  isRazorpayConfigured,
  refundRazorpayPayment,
  signDemoPayment,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../services/razorpayService.js';
import {
  confirmBookingAllocations,
  ensureActiveHoldForBooking,
  releaseBookingAllocations,
} from '../services/allocationService.js';
import { sendBookingConfirmationEmail } from '../services/emailService.js';

const finalizePaidBooking = async ({ payment, razorpayPaymentId, signature, method = '', webhookVerified = false }) => {
  if (payment.status === 'paid') {
    const booking = await Booking.findById(payment.booking).populate('room');
    return { booking, payment, alreadyPaid: true };
  }

  payment.razorpayPaymentId = razorpayPaymentId;
  if (signature) payment.signature = signature;
  if (method) payment.method = method;
  payment.webhookVerified = webhookVerified || payment.webhookVerified;
  payment.status = 'paid';
  await payment.save();

  const booking = await Booking.findByIdAndUpdate(
    payment.booking,
    {
      paymentStatus: 'paid',
      bookingStatus: 'confirmed',
      holdExpiresAt: null,
    },
    { new: true }
  ).populate('room');

  await confirmBookingAllocations(payment.booking);

  try {
    await sendBookingConfirmationEmail(booking, booking.room);
  } catch (emailErr) {
    console.error('Failed to send confirmation email:', emailErr.message);
  }

  return { booking, payment, alreadyPaid: false };
};

export const getPaymentConfig = (req, res) => {
  res.json({
    success: true,
    data: {
      gateway: 'razorpay',
      configured: isRazorpayConfigured(),
      demoMode: isPaymentDemoMode(),
      mode: getRazorpayMode(),
      keyId: getRazorpayKeyId(),
      currency: 'INR',
    },
  });
};

export const createOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId).populate('room');

    if (!booking) throw new AppError('Booking not found', 404);
    if (booking.paymentStatus === 'paid') {
      throw new AppError('Booking is already paid', 400);
    }

    const existingPaid = await Payment.findOne({
      booking: booking._id,
      status: 'paid',
    });
    if (existingPaid) {
      throw new AppError('Payment already completed for this booking', 400);
    }

    // Ensure physical room unit lock is active before collecting payment
    await ensureActiveHoldForBooking(booking);

    const pendingPayment = await Payment.findOne({
      booking: booking._id,
      status: 'created',
      gateway: isRazorpayConfigured() ? 'razorpay' : 'razorpay_demo',
    });

    if (pendingPayment) {
      return res.json({
        success: true,
        data: {
          orderId: pendingPayment.razorpayOrderId,
          amount: pendingPayment.amount,
          currency: pendingPayment.currency,
          keyId: getRazorpayKeyId(),
          gateway: pendingPayment.gateway,
          mode: getRazorpayMode(),
          booking,
        },
      });
    }

    const order = await createRazorpayOrder(booking.amount, booking.bookingId, {
      bookingId: booking.bookingId,
      guestEmail: booking.email,
      roomType: booking.roomType,
      rooms: (booking.assignedRoomNumbers || []).join(','),
    });

    await Payment.create({
      booking: booking._id,
      gateway: order.gateway || 'razorpay',
      razorpayOrderId: order.id,
      amount: booking.amount,
      currency: order.currency || 'INR',
      status: 'created',
    });

    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: booking.amount,
        currency: order.currency || 'INR',
        keyId: getRazorpayKeyId(),
        gateway: order.gateway || 'razorpay',
        mode: getRazorpayMode(),
        booking,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const simulateDemoPayment = async (req, res, next) => {
  try {
    if (!isPaymentDemoMode()) {
      throw new AppError('Demo payment simulation is disabled in live mode', 403);
    }

    const { orderId, bookingId, method = 'upi_demo' } = req.body;
    const payment = await Payment.findOne({ razorpayOrderId: orderId });
    if (!payment || payment.gateway !== 'razorpay_demo') {
      throw new AppError('Demo payment order not found', 404);
    }

    const booking = await Booking.findById(bookingId || payment.booking);
    if (!booking) throw new AppError('Booking not found', 404);

    // Confirm room allocation hasn't been lost
    await ensureActiveHoldForBooking(booking);

    const demoPaymentId = `pay_demo_${crypto.randomBytes(6).toString('hex')}`;
    const signature = signDemoPayment(orderId, demoPaymentId);

    const result = await finalizePaidBooking({
      payment,
      razorpayPaymentId: demoPaymentId,
      signature,
      method,
    });

    res.json({
      success: true,
      data: {
        booking: result.booking,
        payment: result.payment,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } =
      req.body;

    const isValid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: 'failed' }
      );
      if (bookingId) {
        await Booking.findByIdAndUpdate(bookingId, { paymentStatus: 'failed' });
      }
      throw new AppError('Payment signature verification failed', 400);
    }

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    if (!payment) throw new AppError('Payment record not found', 404);

    const result = await finalizePaidBooking({
      payment,
      razorpayPaymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    res.json({
      success: true,
      data: { booking: result.booking, payment: result.payment },
    });
  } catch (err) {
    next(err);
  }
};

export const handleRazorpayWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body);

    if (!verifyWebhookSignature(rawBody, signature)) {
      throw new AppError('Invalid webhook signature', 400);
    }

    const event = req.body?.event;
    const entity = req.body?.payload?.payment?.entity;

    if (event === 'payment.captured' && entity?.order_id) {
      const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
      if (payment) {
        await finalizePaidBooking({
          payment,
          razorpayPaymentId: entity.id,
          method: entity.method || '',
          webhookVerified: true,
        });
      }
    } else if (event === 'payment.failed' && entity?.order_id) {
      const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
      if (payment && payment.status !== 'paid') {
        payment.status = 'failed';
        await payment.save();
        await Booking.findByIdAndUpdate(payment.booking, { paymentStatus: 'failed' });
      }
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
};

export const handlePaymentFailure = async (req, res, next) => {
  try {
    const { orderId, bookingId, reason } = req.body;

    if (orderId) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: orderId, status: { $ne: 'paid' } },
        { status: 'failed' }
      );
    }

    if (bookingId) {
      const booking = await Booking.findById(bookingId);
      if (booking && booking.paymentStatus !== 'paid') {
        booking.paymentStatus = 'failed';
        await booking.save();
      }
    }

    res.json({
      success: true,
      message: reason || 'Payment failure recorded',
    });
  } catch (err) {
    next(err);
  }
};

export const refundPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) throw new AppError('Payment not found', 404);
    if (payment.status !== 'paid') {
      throw new AppError('Only paid transactions can be refunded', 400);
    }

    const refundAmount = Number(req.body.amount) || payment.amount;
    const refund = await refundRazorpayPayment(payment.razorpayPaymentId, refundAmount);

    payment.status = 'refunded';
    payment.refundId = refund.id;
    payment.refundAmount = refundAmount;
    await payment.save();

    await Booking.findByIdAndUpdate(payment.booking, {
      paymentStatus: 'refunded',
      bookingStatus: 'cancelled',
      holdExpiresAt: null,
    });
    await releaseBookingAllocations(payment.booking);

    res.json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
};

export const getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate({
        path: 'booking',
        populate: { path: 'room' },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: payments.length, data: payments });
  } catch (err) {
    next(err);
  }
};

export const getRazorpayKey = (req, res) => {
  res.json({ success: true, keyId: getRazorpayKeyId() });
};
