import NightAllocation from '../models/NightAllocation.js';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import { AppError } from '../middleware/errorHandler.js';
import { getNightDates, getTodayDateString, parseUTCDate } from '../utils/helpers.js';

export const HOLD_DURATION_MINUTES = Number(process.env.BOOKING_HOLD_MINUTES) || 15;

/**
 * Releases any expired unpaid online checkout holds so rooms become immediately bookable again.
 */
export const releaseExpiredHolds = async () => {
  const now = new Date();
  const expiredAllocations = await NightAllocation.find({
    status: 'held',
    holdExpiresAt: { $lte: now },
  }).select('booking room');

  if (expiredAllocations.length === 0) return 0;

  const bookingIds = [
    ...new Set(expiredAllocations.map((a) => a.booking?.toString()).filter(Boolean)),
  ];

  await NightAllocation.deleteMany({
    status: 'held',
    holdExpiresAt: { $lte: now },
  });

  if (bookingIds.length > 0) {
    await Booking.updateMany(
      {
        _id: { $in: bookingIds },
        paymentStatus: 'pending',
        bookingStatus: 'pending',
      },
      {
        $set: {
          bookingStatus: 'cancelled',
          paymentStatus: 'failed',
          holdExpiresAt: null,
          notes: 'Hold expired before payment completion',
        },
      }
    );
  }

  return expiredAllocations.length;
};

/**
 * Computes which physical room units are completely free across EVERY night in [checkIn, checkOut).
 * Checking unit-level continuity prevents false availability when different rooms are booked on different nights.
 */
export const getAvailableUnitsForRange = async (room, checkIn, checkOut, excludeBookingId = null) => {
  await releaseExpiredHolds();

  const nightDates = getNightDates(checkIn, checkOut);
  if (nightDates.length === 0) {
    return {
      nightDates: [],
      totalRooms: room.roomNumbers.length,
      availableCount: 0,
      availableRoomNumbers: [],
      occupiedRoomNumbers: room.roomNumbers,
    };
  }

  const query = {
    room: room._id,
    nightDate: { $in: nightDates },
  };
  if (excludeBookingId) {
    query.booking = { $ne: excludeBookingId };
  }

  const existing = await NightAllocation.find(query).select('roomNumber nightDate status channel');
  const blockedSet = new Set(existing.map((item) => item.roomNumber));

  const availableRoomNumbers = room.roomNumbers.filter((num) => !blockedSet.has(num));
  const occupiedRoomNumbers = room.roomNumbers.filter((num) => blockedSet.has(num));

  return {
    nightDates,
    totalRooms: room.roomNumbers.length,
    availableCount: availableRoomNumbers.length,
    availableRoomNumbers,
    occupiedRoomNumbers,
  };
};

/**
 * Synchronizes the cached `room.available` count with tonight's live allocations.
 */
export const syncTodayAvailabilityCache = async (roomId) => {
  const room = await Room.findById(roomId);
  if (!room) return null;

  const today = getTodayDateString();
  const occupiedTonight = await NightAllocation.distinct('roomNumber', {
    room: room._id,
    nightDate: today,
  });

  const available = Math.max(0, room.roomNumbers.length - occupiedTonight.length);
  if (room.available !== available || room.totalRooms !== room.roomNumbers.length) {
    room.totalRooms = room.roomNumbers.length;
    room.available = available;
    await room.save();
  }
  return available;
};

/**
 * Atomically allots `numberOfRooms` physical room numbers across all `nightDates`.
 * Uses MongoDB's unique index on (room, roomNumber, nightDate) so concurrent direct + OTA
 * bookings can NEVER allocate the same room on the same night.
 */
export const allocateRoomsAtomically = async ({
  room,
  checkIn,
  checkOut,
  numberOfRooms,
  bookingId,
  channel = 'direct',
  status = 'held',
  holdExpiresAt = null,
  preferredRoomNumbers = [],
  excludeBookingId = null,
}) => {
  const nightDates = getNightDates(checkIn, checkOut);
  if (nightDates.length === 0) {
    throw new AppError('Check-out date must be after check-in date', 400);
  }

  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const availability = await getAvailableUnitsForRange(
      room,
      checkIn,
      checkOut,
      excludeBookingId
    );

    if (availability.availableCount < numberOfRooms) {
      throw new AppError(
        availability.availableCount <= 0
          ? `All ${room.name}s are sold out for the selected dates`
          : `Only ${availability.availableCount} ${room.name}(s) available for the selected dates`,
        409
      );
    }

    // Prioritize preferred room numbers if they are available, then fill sequentially
    const preferredValid = preferredRoomNumbers.filter((num) =>
      availability.availableRoomNumbers.includes(num)
    );
    const remaining = availability.availableRoomNumbers.filter(
      (num) => !preferredValid.includes(num)
    );
    const selectedRooms = [...preferredValid, ...remaining].slice(0, numberOfRooms);

    if (selectedRooms.length < numberOfRooms) {
      throw new AppError(`Insufficient rooms available for ${room.name}`, 409);
    }

    const docs = [];
    for (const roomNumber of selectedRooms) {
      for (const nightDate of nightDates) {
        docs.push({
          room: room._id,
          roomType: room.roomType,
          roomNumber,
          nightDate,
          booking: bookingId,
          channel,
          status,
          holdExpiresAt: status === 'held' ? holdExpiresAt : null,
        });
      }
    }

    try {
      await NightAllocation.insertMany(docs, { ordered: true });
      await syncTodayAvailabilityCache(room._id);
      return selectedRooms;
    } catch (err) {
      // Roll back any partial allocations inserted by this booking before retrying
      await NightAllocation.deleteMany({ booking: bookingId });

      if (err.code === 11000 && attempt < maxAttempts) {
        continue;
      }
      if (err.code === 11000) {
        throw new AppError(
          'Room was just booked by another guest or channel. Please try again.',
          409
        );
      }
      throw err;
    }
  }
};

export const confirmBookingAllocations = async (bookingId) => {
  const result = await NightAllocation.updateMany(
    { booking: bookingId },
    { $set: { status: 'confirmed', holdExpiresAt: null } }
  );
  const booking = await Booking.findById(bookingId);
  if (booking) {
    await syncTodayAvailabilityCache(booking.room);
  }
  return result;
};

export const releaseBookingAllocations = async (bookingId) => {
  const booking = await Booking.findById(bookingId);
  const result = await NightAllocation.deleteMany({ booking: bookingId });
  if (booking) {
    await syncTodayAvailabilityCache(booking.room);
  }
  return result;
};

/**
 * Reassigns an existing booking to different physical room numbers safely without double-booking.
 */
export const reassignBookingRooms = async (bookingId, newRoomNumbers) => {
  const booking = await Booking.findById(bookingId).populate('room');
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.bookingStatus === 'cancelled') {
    throw new AppError('Cannot assign rooms to a cancelled booking', 400);
  }

  const room = booking.room;
  const cleaned = [...new Set(newRoomNumbers.map((n) => String(n).trim()).filter(Boolean))];
  if (cleaned.length !== booking.numberOfRooms) {
    throw new AppError(`Please select exactly ${booking.numberOfRooms} room number(s)`, 400);
  }

  for (const num of cleaned) {
    if (!room.roomNumbers.includes(num)) {
      throw new AppError(`Room ${num} does not belong to ${room.name}`, 400);
    }
  }

  const nightDates = getNightDates(booking.checkIn, booking.checkOut);
  const conflict = await NightAllocation.findOne({
    room: room._id,
    roomNumber: { $in: cleaned },
    nightDate: { $in: nightDates },
    booking: { $ne: booking._id },
  });

  if (conflict) {
    throw new AppError(
      `Room ${conflict.roomNumber} is already allotted on ${conflict.nightDate}`,
      409
    );
  }

  await NightAllocation.deleteMany({ booking: booking._id });

  const status =
    booking.paymentStatus === 'paid' || booking.bookingStatus === 'confirmed' || booking.bookingStatus === 'checked_in'
      ? 'confirmed'
      : 'held';

  const docs = [];
  for (const roomNumber of cleaned) {
    for (const nightDate of nightDates) {
      docs.push({
        room: room._id,
        roomType: room.roomType,
        roomNumber,
        nightDate,
        booking: booking._id,
        channel: booking.sourceChannel,
        status,
        holdExpiresAt: status === 'held' ? booking.holdExpiresAt : null,
      });
    }
  }

  await NightAllocation.insertMany(docs, { ordered: true });
  booking.assignedRoomNumbers = cleaned;
  booking.conflictStatus = 'none';
  booking.conflictNote = '';
  await booking.save();
  await syncTodayAvailabilityCache(room._id);

  return booking;
};

/**
 * Blocks a specific room unit for maintenance or offline hold.
 */
export const blockRoomMaintenance = async ({ room, roomNumber, checkIn, checkOut, note = 'Maintenance' }) => {
  if (!room.roomNumbers.includes(roomNumber)) {
    throw new AppError(`Room ${roomNumber} not found in ${room.name}`, 404);
  }

  const nightDates = getNightDates(checkIn, checkOut);
  if (nightDates.length === 0) {
    throw new AppError('End date must be after start date', 400);
  }

  await releaseExpiredHolds();

  const conflict = await NightAllocation.findOne({
    room: room._id,
    roomNumber,
    nightDate: { $in: nightDates },
  });

  if (conflict) {
    throw new AppError(
      `Room ${roomNumber} already has a ${conflict.status} allocation on ${conflict.nightDate}`,
      409
    );
  }

  const docs = nightDates.map((nightDate) => ({
    room: room._id,
    roomType: room.roomType,
    roomNumber,
    nightDate,
    booking: null,
    channel: 'maintenance',
    status: 'maintenance',
    note,
  }));

  await NightAllocation.insertMany(docs, { ordered: true });
  await syncTodayAvailabilityCache(room._id);
  return { roomNumber, nightDates, note };
};

export const unblockRoomMaintenance = async ({ roomId, roomNumber, checkIn, checkOut }) => {
  const nightDates = getNightDates(checkIn, checkOut);
  const query = {
    room: roomId,
    roomNumber,
    status: 'maintenance',
  };
  if (nightDates.length > 0) {
    query.nightDate = { $in: nightDates };
  }
  const result = await NightAllocation.deleteMany(query);
  await syncTodayAvailabilityCache(roomId);
  return result.deletedCount;
};

/**
 * Extends or re-validates hold when initiating payment.
 */
export const ensureActiveHoldForBooking = async (booking) => {
  await releaseExpiredHolds();
  const existingCount = await NightAllocation.countDocuments({ booking: booking._id });
  const expectedCount = booking.numberOfRooms * booking.numberOfNights;

  if (existingCount === expectedCount && booking.bookingStatus !== 'cancelled') {
    const newExpiry = new Date(Date.now() + HOLD_DURATION_MINUTES * 60 * 1000);
    await NightAllocation.updateMany(
      { booking: booking._id, status: 'held' },
      { $set: { holdExpiresAt: newExpiry } }
    );
    booking.holdExpiresAt = newExpiry;
    await booking.save();
    return booking.assignedRoomNumbers;
  }

  // Hold expired — re-allocate atomically if rooms are still free
  const room = await Room.findById(booking.room);
  if (!room) throw new AppError('Room not found', 404);

  const newExpiry = new Date(Date.now() + HOLD_DURATION_MINUTES * 60 * 1000);
  const assigned = await allocateRoomsAtomically({
    room,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    numberOfRooms: booking.numberOfRooms,
    bookingId: booking._id,
    channel: booking.sourceChannel || 'direct',
    status: 'held',
    holdExpiresAt: newExpiry,
    preferredRoomNumbers: booking.assignedRoomNumbers || [],
  });

  booking.assignedRoomNumbers = assigned;
  booking.bookingStatus = 'pending';
  booking.paymentStatus = 'pending';
  booking.holdExpiresAt = newExpiry;
  await booking.save();
  return assigned;
};

export const getNightDateRange = (startDateStr, days = 14) => {
  const start = parseUTCDate(startDateStr || getTodayDateString());
  const dates = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    dates.push(`${y}-${m}-${day}`);
  }
  return dates;
};
