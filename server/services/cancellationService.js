import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import { AppError } from '../middleware/errorHandler.js';
import { releaseBookingAllocations } from './allocationService.js';
import { refundRazorpayPayment } from './razorpayService.js';
import { sendBookingCancellationEmail } from './emailService.js';
import { sanitizeString, toDateString } from '../utils/helpers.js';

export const FREE_CANCELLATION_HOURS = 48;

/**
 * Evaluates hotel cancellation policy:
 * - Free cancellation (100% refund) up to 48 hours before check-in (12:00 PM IST).
 * - Within 48 hours of check-in: 1-night retention fee (including GST); remainder refunded.
 * - After check-in time (12:00 PM IST) has passed, online self-cancellation is closed.
 */
export const evaluateCancellationPolicy = (booking, now = new Date()) => {
  if (!booking) {
    return { allowed: false, reason: 'Booking not found' };
  }
  if (booking.bookingStatus === 'cancelled') {
    return { allowed: false, reason: 'This booking is already cancelled' };
  }
  if (['checked_in', 'completed'].includes(booking.bookingStatus)) {
    return {
      allowed: false,
      reason: 'Checked-in or completed stays cannot be cancelled online',
    };
  }

  const checkInStr = toDateString(booking.checkIn);
  const checkInMoment = new Date(`${checkInStr}T12:00:00+05:30`);
  const hoursUntilCheckIn = (checkInMoment.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (booking.paymentStatus !== 'paid') {
    return {
      allowed: true,
      tier: 'unpaid',
      hoursUntilCheckIn: Math.max(0, Math.round(hoursUntilCheckIn * 10) / 10),
      checkInDeadline: checkInMoment.toISOString(),
      freeCancellationDeadline: new Date(
        checkInMoment.getTime() - FREE_CANCELLATION_HOURS * 60 * 60 * 1000
      ).toISOString(),
      retentionAmount: 0,
      refundAmount: 0,
      refundPercent: 0,
      policySummary:
        'This reservation has not been paid yet. Cancelling now immediately releases your room hold at no charge.',
    };
  }

  if (hoursUntilCheckIn <= 0) {
    return {
      allowed: false,
      tier: 'past_checkin',
      hoursUntilCheckIn: 0,
      checkInDeadline: checkInMoment.toISOString(),
      retentionAmount: booking.amount,
      refundAmount: 0,
      refundPercent: 0,
      reason:
        'Check-in time (12:00 PM IST) has already passed. Please call the hotel front desk for assistance.',
    };
  }

  const freeDeadline = new Date(
    checkInMoment.getTime() - FREE_CANCELLATION_HOURS * 60 * 60 * 1000
  );

  if (hoursUntilCheckIn >= FREE_CANCELLATION_HOURS) {
    return {
      allowed: true,
      tier: 'free_cancellation',
      hoursUntilCheckIn: Math.round(hoursUntilCheckIn * 10) / 10,
      checkInDeadline: checkInMoment.toISOString(),
      freeCancellationDeadline: freeDeadline.toISOString(),
      retentionAmount: 0,
      refundAmount: booking.amount,
      refundPercent: 100,
      policySummary:
        'Eligible for 100% Free Cancellation (48+ hours before 12:00 PM check-in). Full amount will be refunded.',
    };
  }

  // Within 48 hours of check-in: 1-night retention charge (pro-rated across total nights including GST)
  const perNightTotal = Math.round(booking.amount / Math.max(1, booking.numberOfNights));
  const retentionAmount = Math.min(booking.amount, perNightTotal);
  const refundAmount = Math.max(0, booking.amount - retentionAmount);
  const refundPercent =
    booking.amount > 0 ? Math.round((refundAmount / booking.amount) * 100) : 0;

  return {
    allowed: true,
    tier: 'late_cancellation_retention',
    hoursUntilCheckIn: Math.round(hoursUntilCheckIn * 10) / 10,
    checkInDeadline: checkInMoment.toISOString(),
    freeCancellationDeadline: freeDeadline.toISOString(),
    retentionAmount,
    refundAmount,
    refundPercent,
    policySummary:
      refundAmount > 0
        ? `Within 48 hours of check-in: 1-night retention fee (₹${retentionAmount.toLocaleString(
            'en-IN'
          )}) applies. Remaining ₹${refundAmount.toLocaleString('en-IN')} will be refunded.`
        : `Within 48 hours of check-in on a 1-night booking: 1-night retention fee (₹${retentionAmount.toLocaleString(
            'en-IN'
          )}) applies (non-refundable).`,
  };
};

export const cancelBookingWithPolicy = async ({
  booking,
  cancelledBy = 'guest',
  reason = '',
  adminOverride = false,
}) => {
  const evaluation = evaluateCancellationPolicy(booking);

  if (!evaluation.allowed && !adminOverride) {
    throw new AppError(evaluation.reason || 'Booking cannot be cancelled online', 400);
  }

  const refundAmount = adminOverride && !evaluation.allowed ? 0 : evaluation.refundAmount;
  const retentionAmount =
    adminOverride && !evaluation.allowed
      ? booking.paymentStatus === 'paid'
        ? booking.amount
        : 0
      : evaluation.retentionAmount;

  let refundDetails = null;
  if (booking.paymentStatus === 'paid' && refundAmount > 0) {
    const paidPayment = await Payment.findOne({
      booking: booking._id,
      status: 'paid',
    });

    if (paidPayment && paidPayment.razorpayPaymentId) {
      refundDetails = await refundRazorpayPayment(paidPayment.razorpayPaymentId, refundAmount);
      paidPayment.status = 'refunded';
      paidPayment.refundId = refundDetails.id;
      paidPayment.refundAmount = refundAmount;
      await paidPayment.save();
    }
  }

  booking.bookingStatus = 'cancelled';
  if (booking.paymentStatus === 'paid' && refundAmount > 0) {
    booking.paymentStatus = 'refunded';
  } else if (booking.paymentStatus === 'pending') {
    booking.paymentStatus = 'failed';
  }
  booking.cancelledAt = new Date();
  booking.cancelledBy = cancelledBy;
  booking.cancellationReason = sanitizeString(reason || 'Cancelled by guest');
  booking.refundAmount = refundAmount;
  booking.retentionAmount = retentionAmount;
  booking.holdExpiresAt = null;
  await booking.save();

  await releaseBookingAllocations(booking._id);
  await booking.populate('room');

  try {
    await sendBookingCancellationEmail(booking, booking.room);
  } catch (err) {
    console.error('Failed to send cancellation email:', err.message);
  }

  return {
    booking,
    policy: evaluation,
    refund: refundDetails,
  };
};
