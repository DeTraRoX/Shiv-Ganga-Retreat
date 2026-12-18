import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  allocateRoomsAtomically,
  confirmBookingAllocations,
  getAvailableUnitsForRange,
  HOLD_DURATION_MINUTES,
  reassignBookingRooms,
  releaseBookingAllocations,
  releaseExpiredHolds,
} from '../services/allocationService.js';
import {
  cancelBookingWithPolicy,
  evaluateCancellationPolicy,
} from '../services/cancellationService.js';
import { escapeRegex, signGuestBookingToken } from '../middleware/security.js';
import {
  calculateBookingAmount,
  calculateNights,
  generateBookingId,
  getTodayDateString,
  parseUTCDate,
  sanitizeString,
  toDateString,
} from '../utils/helpers.js';

export const createBooking = async (req, res, next) => {
  try {
    await releaseExpiredHolds();

    const {
      roomId,
      guestName,
      email,
      phone,
      checkIn,
      checkOut,
      guests,
      numberOfRooms,
      specialRequests,
    } = req.body;

    let room = null;
    if (mongoose.Types.ObjectId.isValid(roomId)) {
      room = await Room.findById(roomId);
    } else if (roomId) {
      room = await Room.findOne({ slug: String(roomId).toLowerCase(), isActive: true });
    }

    if (!room || !room.isActive) {
      throw new AppError('Room not found', 404);
    }

    const nights = calculateNights(checkIn, checkOut);
    if (nights <= 0) {
      throw new AppError('Check-out must be after check-in', 400);
    }

    const checkInStr = toDateString(checkIn);
    const todayStr = getTodayDateString();
    if (checkInStr < todayStr) {
      throw new AppError('Check-in date cannot be in the past', 400);
    }

    if (guests > room.capacity * numberOfRooms) {
      throw new AppError(
        `Maximum ${room.capacity * numberOfRooms} guests for ${numberOfRooms} ${room.name}(s)`,
        400
      );
    }

    const checkInDate = parseUTCDate(checkIn);
    const checkOutDate = parseUTCDate(checkOut);
    const cleanEmail = String(email).toLowerCase().trim();

    const existingDuplicate = await Booking.findOne({
      email: cleanEmail,
      room: room._id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      paymentStatus: 'paid',
      bookingStatus: { $ne: 'cancelled' },
    });

    if (existingDuplicate) {
      throw new AppError('A confirmed booking already exists for this email and dates', 409);
    }

    const previousPending = await Booking.find({
      email: cleanEmail,
      room: room._id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      paymentStatus: 'pending',
      bookingStatus: 'pending',
    });
    for (const prev of previousPending) {
      prev.bookingStatus = 'cancelled';
      prev.paymentStatus = 'failed';
      prev.notes = 'Superseded by newer checkout attempt';
      await prev.save();
      await releaseBookingAllocations(prev._id);
    }

    const taxRate = Number(process.env.TAX_RATE) || 12;
    const { subtotal, taxAmount, amount } = calculateBookingAmount({
      pricePerNight: room.price,
      numberOfNights: nights,
      numberOfRooms,
      taxRate,
    });

    const holdExpiresAt = new Date(Date.now() + HOLD_DURATION_MINUTES * 60 * 1000);

    const booking = await Booking.create({
      bookingId: generateBookingId(),
      sourceChannel: 'direct',
      guestName: sanitizeString(guestName),
      email: cleanEmail,
      phone: sanitizeString(phone),
      room: room._id,
      roomType: room.roomType,
      assignedRoomNumbers: [],
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
      numberOfRooms,
      numberOfNights: nights,
      subtotal,
      taxAmount,
      amount,
      paymentMethod: 'razorpay',
      specialRequests: sanitizeString(specialRequests || ''),
      paymentStatus: 'pending',
      bookingStatus: 'pending',
      holdExpiresAt,
    });

    try {
      const assignedRooms = await allocateRoomsAtomically({
        room,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        numberOfRooms,
        bookingId: booking._id,
        channel: 'direct',
        status: 'held',
        holdExpiresAt,
      });

      booking.assignedRoomNumbers = assignedRooms;
      await booking.save();
      await booking.populate('room');

      const accessToken = signGuestBookingToken(booking);
      res.status(201).json({ success: true, data: booking, accessToken });
    } catch (allocErr) {
      await Booking.findByIdAndDelete(booking._id);
      throw allocErr;
    }
  } catch (err) {
    next(err);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    await releaseExpiredHolds();
    const booking = await Booking.findById(req.params.id).populate('room');
    if (!booking) throw new AppError('Booking not found', 404);
    const data = booking.toObject();
    data.cancellationPolicy = evaluateCancellationPolicy(booking);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const getBookingByBookingId = async (req, res, next) => {
  try {
    await releaseExpiredHolds();
    const booking = await Booking.findOne({
      bookingId: String(req.params.bookingId).trim().toUpperCase(),
    }).populate('room');
    if (!booking) throw new AppError('Booking not found', 404);
    const data = booking.toObject();
    data.cancellationPolicy = evaluateCancellationPolicy(booking);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const verifyBookingContact = (booking, contact) => {
  const normalizedContact = String(contact || '').trim().toLowerCase();
  const digitsContact = normalizedContact.replace(/\D/g, '');
  const bookingPhoneDigits = String(booking.phone || '').replace(/\D/g, '');

  const emailMatch = booking.email.toLowerCase() === normalizedContact;
  const phoneMatch =
    digitsContact.length >= 6 &&
    bookingPhoneDigits.length >= 6 &&
    bookingPhoneDigits.slice(-10) === digitsContact.slice(-10);

  return emailMatch || phoneMatch;
};

export const lookupGuestBooking = async (req, res, next) => {
  try {
    await releaseExpiredHolds();
    const bookingId = req.body?.bookingId || req.query?.bookingId;
    const contact = req.body?.contact || req.query?.contact;

    if (!bookingId || !contact) {
      throw new AppError('Booking ID and registered email or phone are required', 400);
    }

    const booking = await Booking.findOne({
      bookingId: String(bookingId).trim().toUpperCase(),
    }).populate('room');

    // Return uniform error message to prevent booking ID enumeration
    if (!booking || !verifyBookingContact(booking, contact)) {
      throw new AppError('No matching reservation found for those details', 404);
    }

    const accessToken = signGuestBookingToken(booking);
    const data = booking.toObject();
    data.cancellationPolicy = evaluateCancellationPolicy(booking);

    res.json({ success: true, data, accessToken });
  } catch (err) {
    next(err);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    await releaseExpiredHolds();
    const booking = await Booking.findById(req.params.id).populate('room');
    if (!booking) throw new AppError('Booking not found', 404);

    // If not authenticated as admin or via scoped guest token, verify bookingId + contact
    if (!req.isAdmin && !req.guestAuth) {
      const { bookingId, contact } = req.body || {};
      if (!bookingId || !contact || booking.bookingId !== String(bookingId).trim().toUpperCase() || !verifyBookingContact(booking, contact)) {
        throw new AppError('Authorization required to cancel this booking', 403);
      }
    }

    const result = await cancelBookingWithPolicy({
      booking,
      cancelledBy: req.isAdmin ? 'admin' : 'guest',
      reason: req.body?.reason || '',
      adminOverride: Boolean(req.isAdmin && req.body?.adminOverride),
    });

    const data = result.booking.toObject();
    data.cancellationPolicy = evaluateCancellationPolicy(result.booking);

    res.json({
      success: true,
      message:
        result.booking.refundAmount > 0
          ? `Booking cancelled. Refund of ₹${result.booking.refundAmount.toLocaleString('en-IN')} initiated.`
          : 'Booking cancelled and room inventory released.',
      data,
      policy: result.policy,
      refund: result.refund,
    });
  } catch (err) {
    next(err);
  }
};

export const checkAvailability = async (req, res, next) => {
  try {
    const { roomId, checkIn, checkOut, numberOfRooms = 1 } = req.query;

    let room = null;
    if (mongoose.Types.ObjectId.isValid(roomId)) {
      room = await Room.findById(roomId);
    } else if (roomId) {
      room = await Room.findOne({ slug: String(roomId).toLowerCase(), isActive: true });
    }
    if (!room) throw new AppError('Room not found', 404);

    const nights = calculateNights(checkIn, checkOut);
    if (nights <= 0) {
      throw new AppError('Invalid date range', 400);
    }

    const avail = await getAvailableUnitsForRange(room, checkIn, checkOut);
    if (Number(numberOfRooms) > avail.availableCount) {
      throw new AppError(
        avail.availableCount <= 0
          ? `All ${room.name}s are sold out for the selected dates`
          : `Only ${avail.availableCount} ${room.name}(s) available for selected dates`,
        409
      );
    }

    const taxRate = Number(process.env.TAX_RATE) || 12;
    const pricing = calculateBookingAmount({
      pricePerNight: room.price,
      numberOfNights: nights,
      numberOfRooms: Number(numberOfRooms),
      taxRate,
    });

    res.json({
      success: true,
      data: {
        available: avail.availableCount,
        nights,
        room: {
          id: room._id,
          name: room.name,
          roomType: room.roomType,
          price: room.price,
        },
        pricing,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingStatus, paymentStatus } = req.body;
    const booking = await Booking.findById(req.params.id).populate('room');
    if (!booking) throw new AppError('Booking not found', 404);

    if (bookingStatus === 'cancelled') {
      const result = await cancelBookingWithPolicy({
        booking,
        cancelledBy: 'admin',
        reason: req.body?.reason || 'Cancelled by hotel admin',
        adminOverride: true,
      });
      return res.json({ success: true, data: result.booking });
    }

    if (bookingStatus) booking.bookingStatus = bookingStatus;
    if (paymentStatus) booking.paymentStatus = paymentStatus;

    if (['confirmed', 'checked_in', 'completed'].includes(booking.bookingStatus)) {
      booking.holdExpiresAt = null;
      await confirmBookingAllocations(booking._id);
    }
    await booking.save();

    await booking.populate('room');
    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

export const reassignRooms = async (req, res, next) => {
  try {
    const { roomNumbers } = req.body;
    if (!Array.isArray(roomNumbers) || roomNumbers.length === 0) {
      throw new AppError('roomNumbers array is required', 400);
    }
    const updated = await reassignBookingRooms(req.params.id, roomNumbers);
    await updated.populate('room');
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    await releaseExpiredHolds();
    const { status, search, paymentStatus, channel, conflictStatus } = req.query;
    const filter = {};

    if (status) filter.bookingStatus = String(status);
    if (paymentStatus) filter.paymentStatus = String(paymentStatus);
    if (channel) filter.sourceChannel = String(channel);
    if (conflictStatus) filter.conflictStatus = String(conflictStatus);

    if (search) {
      const safe = escapeRegex(String(search).slice(0, 80));
      filter.$or = [
        { bookingId: { $regex: safe, $options: 'i' } },
        { externalBookingId: { $regex: safe, $options: 'i' } },
        { guestName: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
        { phone: { $regex: safe, $options: 'i' } },
        { assignedRoomNumbers: { $regex: safe, $options: 'i' } },
      ];
    }

    const bookings = await Booking.find(filter)
      .populate('room')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    next(err);
  }
};
