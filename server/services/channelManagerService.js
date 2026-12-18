import Room from '../models/Room.js';
import Booking from '../models/Booking.js';
import NightAllocation from '../models/NightAllocation.js';
import ChannelConnection from '../models/ChannelConnection.js';
import ChannelSyncLog from '../models/ChannelSyncLog.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  allocateRoomsAtomically,
  getNightDateRange,
  releaseBookingAllocations,
  releaseExpiredHolds,
  syncTodayAvailabilityCache,
} from './allocationService.js';
import { buildICalFeed, parseICalFeed } from './icalService.js';
import {
  calculateBookingAmount,
  calculateNights,
  generateBookingId,
  generateSecureToken,
  getTodayDateString,
  parseUTCDate,
  toDateString,
} from '../utils/helpers.js';

const DEFAULT_CHANNELS = [
  { name: 'Booking.com', slug: 'booking_com', commissionPercent: 15, syncMode: 'both' },
  { name: 'MakeMyTrip', slug: 'makemytrip', commissionPercent: 18, syncMode: 'both' },
  { name: 'Goibibo', slug: 'goibibo', commissionPercent: 18, syncMode: 'both' },
  { name: 'Agoda', slug: 'agoda', commissionPercent: 16, syncMode: 'both' },
  { name: 'Airbnb', slug: 'airbnb', commissionPercent: 14, syncMode: 'ical' },
  { name: 'Expedia', slug: 'expedia', commissionPercent: 18, syncMode: 'both' },
];

export const ensureDefaultChannels = async () => {
  const existing = await ChannelConnection.find();
  const existingSlugs = new Set(existing.map((c) => c.slug));

  const toCreate = DEFAULT_CHANNELS.filter((c) => !existingSlugs.has(c.slug)).map((c) => ({
    ...c,
    isEnabled: true,
    exportToken: generateSecureToken(16),
    webhookSecret: generateSecureToken(20),
    icalImports: [
      { roomType: 'AC', roomNumber: '', url: '' },
      { roomType: 'NON_AC', roomNumber: '', url: '' },
    ],
  }));

  if (toCreate.length > 0) {
    await ChannelConnection.insertMany(toCreate);
  }
  return ChannelConnection.find().sort({ name: 1 });
};

/**
 * Resolves a Room document by roomType ('AC' | 'NON_AC'), roomId, or slug.
 */
const resolveRoom = async ({ roomId, roomType }) => {
  if (roomId) {
    const room = await Room.findById(roomId);
    if (room) return room;
  }
  if (roomType) {
    const normalized = String(roomType).toUpperCase().replace(/[^A-Z_]/g, '');
    const mapped =
      normalized === 'NONAC' || normalized === 'NON_AC' ? 'NON_AC' : normalized === 'AC' ? 'AC' : null;
    if (mapped) {
      const room = await Room.findOne({ roomType: mapped, isActive: true });
      if (room) return room;
    }
  }
  throw new AppError('Valid room category (AC or NON_AC) is required', 400);
};

/**
 * Ingests a reservation or cancellation from a third-party OTA (webhook, iCal, or manual).
 * Guarantees zero double-booking: if no physical room is available, flags an overbooking_alert
 * instead of double-allocating an already-occupied room unit.
 */
export const ingestChannelReservation = async ({
  channelSlug,
  externalBookingId,
  roomType,
  roomId,
  checkIn,
  checkOut,
  numberOfRooms = 1,
  guests = 2,
  guestName = 'OTA Guest',
  email = 'ota-guest@hotelshivgangaretreat.com',
  phone = '0000000000',
  amount,
  otaCommission = 0,
  paymentMethod = 'ota_prepaid',
  paymentStatus = 'paid',
  status = 'confirmed',
  preferredRoomNumbers = [],
  specialRequests = '',
  notes = '',
}) => {
  await releaseExpiredHolds();

  const room = await resolveRoom({ roomId, roomType });
  const checkInDate = parseUTCDate(checkIn);
  const checkOutDate = parseUTCDate(checkOut);
  const nights = calculateNights(checkIn, checkOut);

  if (!checkInDate || !checkOutDate || nights <= 0) {
    throw new AppError('Invalid check-in / check-out dates for channel booking', 400);
  }

  // Handle cancellation from OTA
  if (status === 'cancelled') {
    if (!externalBookingId) {
      throw new AppError('externalBookingId is required to cancel an OTA booking', 400);
    }
    const existing = await Booking.findOne({
      sourceChannel: channelSlug,
      externalBookingId: String(externalBookingId),
    }).populate('room');

    if (!existing) {
      return { action: 'ignored', booking: null, conflict: false };
    }

    existing.bookingStatus = 'cancelled';
    existing.conflictStatus = 'none';
    existing.notes = notes || 'Cancelled via channel update';
    await existing.save();
    await releaseBookingAllocations(existing._id);

    return { action: 'cancelled', booking: existing, conflict: false };
  }

  // Check for existing reservation with same (channel, externalBookingId)
  if (externalBookingId) {
    const existing = await Booking.findOne({
      sourceChannel: channelSlug,
      externalBookingId: String(externalBookingId),
    }).populate('room');

    if (existing) {
      const sameDates =
        toDateString(existing.checkIn) === toDateString(checkInDate) &&
        toDateString(existing.checkOut) === toDateString(checkOutDate) &&
        existing.numberOfRooms === Number(numberOfRooms) &&
        existing.roomType === room.roomType;

      if (sameDates && existing.bookingStatus !== 'cancelled') {
        return { action: 'unchanged', booking: existing, conflict: false };
      }

      // Dates/count modified — release old allocations and re-allot atomically
      await releaseBookingAllocations(existing._id);
      existing.room = room._id;
      existing.roomType = room.roomType;
      existing.checkIn = checkInDate;
      existing.checkOut = checkOutDate;
      existing.numberOfNights = nights;
      existing.numberOfRooms = Number(numberOfRooms);
      existing.guests = Number(guests) || existing.guests;
      existing.guestName = guestName || existing.guestName;
      existing.bookingStatus = 'confirmed';
      existing.paymentStatus = paymentStatus;

      try {
        const assigned = await allocateRoomsAtomically({
          room,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          numberOfRooms: Number(numberOfRooms),
          bookingId: existing._id,
          channel: channelSlug,
          status: 'confirmed',
          preferredRoomNumbers,
        });
        existing.assignedRoomNumbers = assigned;
        existing.conflictStatus = 'none';
        existing.conflictNote = '';
        await existing.save();
        return { action: 'updated', booking: existing, conflict: false };
      } catch (err) {
        if (err.statusCode === 409) {
          existing.assignedRoomNumbers = [];
          existing.conflictStatus = 'overbooking_alert';
          existing.conflictNote = err.message;
          await existing.save();
          return { action: 'conflict', booking: existing, conflict: true, message: err.message };
        }
        throw err;
      }
    }
  }

  const taxRate = Number(process.env.TAX_RATE) || 12;
  const pricing = calculateBookingAmount({
    pricePerNight: room.price,
    numberOfNights: nights,
    numberOfRooms: Number(numberOfRooms),
    taxRate,
  });

  const finalAmount = typeof amount === 'number' && amount >= 0 ? amount : pricing.amount;

  const booking = await Booking.create({
    bookingId: generateBookingId(),
    sourceChannel: channelSlug,
    externalBookingId: externalBookingId ? String(externalBookingId) : null,
    guestName,
    email,
    phone,
    room: room._id,
    roomType: room.roomType,
    assignedRoomNumbers: [],
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests: Number(guests) || 2,
    numberOfRooms: Number(numberOfRooms),
    numberOfNights: nights,
    subtotal: pricing.subtotal,
    taxAmount: pricing.taxAmount,
    otaCommission: Number(otaCommission) || 0,
    amount: finalAmount,
    paymentMethod,
    paymentStatus,
    bookingStatus: 'confirmed',
    specialRequests,
    notes,
  });

  try {
    const assigned = await allocateRoomsAtomically({
      room,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      numberOfRooms: Number(numberOfRooms),
      bookingId: booking._id,
      channel: channelSlug,
      status: 'confirmed',
      preferredRoomNumbers,
    });

    booking.assignedRoomNumbers = assigned;
    await booking.save();
    await booking.populate('room');

    return { action: 'created', booking, conflict: false };
  } catch (err) {
    if (err.statusCode === 409) {
      booking.conflictStatus = 'overbooking_alert';
      booking.conflictNote = `${err.message} (Channel: ${channelSlug})`;
      await booking.save();
      await booking.populate('room');
      return { action: 'conflict', booking, conflict: true, message: err.message };
    }
    await Booking.findByIdAndDelete(booking._id);
    throw err;
  }
};

/**
 * Exports outbound iCal feed.
 * - If `roomNumber` is specified, exports unit-level blocked ranges for that exact room.
 * - Otherwise exports category-level sold-out ranges where available inventory === 0.
 */
export const generateOutboundICal = async ({ roomType, roomNumber = null }) => {
  await releaseExpiredHolds();

  const room = await resolveRoom({ roomType });
  const todayStr = getTodayDateString();

  if (roomNumber) {
    if (!room.roomNumbers.includes(roomNumber)) {
      throw new AppError(`Room unit ${roomNumber} not found in ${room.name}`, 404);
    }

    const allocations = await NightAllocation.find({
      room: room._id,
      roomNumber,
      nightDate: { $gte: todayStr },
    })
      .populate('booking', 'bookingId sourceChannel guestName')
      .sort({ nightDate: 1 });

    // Group contiguous dates per booking/maintenance into VEVENTs
    const events = [];
    for (const alloc of allocations) {
      const prev = events[events.length - 1];
      const nextOfPrev = prev ? toDateString(new Date(Date.parse(prev.endDate + 'T00:00:00Z'))) : null;
      const allocKey = alloc.booking?._id?.toString() || `maint-${alloc.note}`;

      if (prev && prev._key === allocKey && nextOfPrev === alloc.nightDate) {
        const dt = parseUTCDate(alloc.nightDate);
        dt.setUTCDate(dt.getUTCDate() + 1);
        prev.endDate = toDateString(dt);
      } else {
        const dt = parseUTCDate(alloc.nightDate);
        dt.setUTCDate(dt.getUTCDate() + 1);
        events.push({
          _key: allocKey,
          uid: `sgr-unit-${roomNumber}-${alloc.nightDate}@hotelshivgangaretreat.com`,
          startDate: alloc.nightDate,
          endDate: toDateString(dt),
          summary:
            alloc.status === 'maintenance'
              ? `Blocked - Maintenance (${roomNumber})`
              : `Reserved (${alloc.channel}) - ${room.name} #${roomNumber}`,
          description: alloc.booking
            ? `Ref: ${alloc.booking.bookingId} | Source: ${alloc.channel}`
            : alloc.note || 'Blocked',
        });
      }
    }

    return buildICalFeed(`Shiv Ganga Retreat - ${room.name} #${roomNumber}`, events);
  }

  // Category-level sold-out feed: only block dates when ALL units of this category are occupied
  const dates = getNightDateRange(todayStr, 365);
  const allocations = await NightAllocation.find({
    room: room._id,
    nightDate: { $gte: todayStr, $lte: dates[dates.length - 1] },
  }).select('nightDate roomNumber');

  const countByDate = new Map();
  for (const alloc of allocations) {
    const set = countByDate.get(alloc.nightDate) || new Set();
    set.add(alloc.roomNumber);
    countByDate.set(alloc.nightDate, set);
  }

  const events = [];
  for (const dateStr of dates) {
    const occupiedCount = countByDate.get(dateStr)?.size || 0;
    if (occupiedCount >= room.roomNumbers.length) {
      const prev = events[events.length - 1];
      if (prev && prev.endDate === dateStr) {
        const dt = parseUTCDate(dateStr);
        dt.setUTCDate(dt.getUTCDate() + 1);
        prev.endDate = toDateString(dt);
      } else {
        const dt = parseUTCDate(dateStr);
        dt.setUTCDate(dt.getUTCDate() + 1);
        events.push({
          uid: `sgr-soldout-${room.roomType}-${dateStr}@hotelshivgangaretreat.com`,
          startDate: dateStr,
          endDate: toDateString(dt),
          summary: `SOLD OUT - ${room.name}`,
          description: `All ${room.roomNumbers.length} ${room.name} units occupied across direct & OTA channels.`,
        });
      }
    }
  }

  return buildICalFeed(`Shiv Ganga Retreat - ${room.name} Availability`, events);
};

/**
 * Fetches and syncs an inbound iCal URL configured on a ChannelConnection.
 */
export const syncChannelICalImport = async (channelDoc, importEntry, direction = 'inbound_ical') => {
  if (!importEntry.url) {
    return { skipped: true };
  }

  let icsText = '';
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const response = await fetch(importEntry.url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }
    icsText = await response.text();
  } catch (err) {
    importEntry.lastSyncedAt = new Date();
    importEntry.lastStatus = 'error';
    importEntry.lastError = err.message;
    await channelDoc.save();

    await ChannelSyncLog.create({
      channel: channelDoc.slug,
      direction,
      roomType: importEntry.roomType,
      status: 'error',
      message: `Failed to fetch iCal URL: ${err.message}`,
    });
    return { error: err.message };
  }

  const events = parseICalFeed(icsText);
  const todayStr = getTodayDateString();

  let bookingsCreated = 0;
  let bookingsUpdated = 0;
  let bookingsCancelled = 0;
  let conflictsDetected = 0;
  const activeExternalIds = new Set();

  for (const ev of events) {
    if (ev.endDate <= todayStr) continue; // skip past events

    const extId = `ical:${importEntry.roomType}:${ev.uid}`;
    if (ev.status === 'CANCELLED') {
      const res = await ingestChannelReservation({
        channelSlug: channelDoc.slug,
        externalBookingId: extId,
        roomType: importEntry.roomType,
        checkIn: ev.startDate,
        checkOut: ev.endDate,
        status: 'cancelled',
      });
      if (res.action === 'cancelled') bookingsCancelled++;
      continue;
    }

    activeExternalIds.add(extId);
    const res = await ingestChannelReservation({
      channelSlug: channelDoc.slug,
      externalBookingId: extId,
      roomType: importEntry.roomType,
      checkIn: ev.startDate,
      checkOut: ev.endDate,
      numberOfRooms: 1,
      guestName: ev.summary || `${channelDoc.name} Guest`,
      preferredRoomNumbers: importEntry.roomNumber ? [importEntry.roomNumber] : [],
      specialRequests: ev.description || '',
      notes: `Synced from ${channelDoc.name} iCal feed`,
      status: 'confirmed',
    });

    if (res.action === 'created') bookingsCreated++;
    else if (res.action === 'updated') bookingsUpdated++;
    else if (res.action === 'conflict') conflictsDetected++;
  }

  // Cancel any future iCal-sourced bookings from this channel+roomType that disappeared from feed
  const existingIcalBookings = await Booking.find({
    sourceChannel: channelDoc.slug,
    roomType: importEntry.roomType,
    externalBookingId: { $regex: `^ical:${importEntry.roomType}:` },
    bookingStatus: { $in: ['confirmed', 'pending'] },
    checkOut: { $gt: parseUTCDate(todayStr) },
  });

  for (const b of existingIcalBookings) {
    if (!activeExternalIds.has(b.externalBookingId)) {
      b.bookingStatus = 'cancelled';
      b.notes = 'Removed from external iCal feed';
      await b.save();
      await releaseBookingAllocations(b._id);
      bookingsCancelled++;
    }
  }

  importEntry.lastSyncedAt = new Date();
  importEntry.lastStatus = conflictsDetected > 0 ? 'conflict' : 'success';
  importEntry.lastError = '';
  channelDoc.lastSyncedAt = new Date();
  channelDoc.totalSyncedBookings += bookingsCreated;
  await channelDoc.save();

  const log = await ChannelSyncLog.create({
    channel: channelDoc.slug,
    direction,
    roomType: importEntry.roomType,
    status: conflictsDetected > 0 ? 'conflict' : 'success',
    eventsProcessed: events.length,
    bookingsCreated,
    bookingsUpdated,
    bookingsCancelled,
    conflictsDetected,
    message: `Processed ${events.length} iCal event(s): ${bookingsCreated} created, ${bookingsUpdated} updated, ${bookingsCancelled} cancelled, ${conflictsDetected} conflict(s).`,
  });

  return log;
};

export const syncAllEnabledChannels = async (direction = 'scheduler') => {
  await releaseExpiredHolds();
  const channels = await ChannelConnection.find({ isEnabled: true });
  const results = [];

  for (const ch of channels) {
    for (const imp of ch.icalImports) {
      if (imp.url) {
        const res = await syncChannelICalImport(ch, imp, direction);
        results.push({ channel: ch.slug, roomType: imp.roomType, res });
      }
    }
  }
  return results;
};

/**
 * Returns the room allotment calendar grid (Tape Chart) across physical rooms and dates.
 */
export const getRoomAllotmentGrid = async (startDateStr, days = 14) => {
  await releaseExpiredHolds();

  const safeStart = startDateStr || getTodayDateString();
  const safeDays = Math.min(31, Math.max(1, Number(days) || 14));
  const dates = getNightDateRange(safeStart, safeDays);

  const rooms = await Room.find({ isActive: true }).sort({ roomType: 1 });
  for (const r of rooms) {
    await syncTodayAvailabilityCache(r._id);
  }

  const allocations = await NightAllocation.find({
    nightDate: { $in: dates },
  }).populate(
    'booking',
    'bookingId guestName phone email sourceChannel bookingStatus paymentStatus amount checkIn checkOut numberOfRooms'
  );

  const allocationMap = {};
  for (const alloc of allocations) {
    const key = `${alloc.roomType}:${alloc.roomNumber}:${alloc.nightDate}`;
    allocationMap[key] = {
      id: alloc._id,
      status: alloc.status,
      channel: alloc.channel,
      note: alloc.note,
      holdExpiresAt: alloc.holdExpiresAt,
      booking: alloc.booking
        ? {
            _id: alloc.booking._id,
            bookingId: alloc.booking.bookingId,
            guestName: alloc.booking.guestName,
            phone: alloc.booking.phone,
            email: alloc.booking.email,
            sourceChannel: alloc.booking.sourceChannel,
            bookingStatus: alloc.booking.bookingStatus,
            paymentStatus: alloc.booking.paymentStatus,
            amount: alloc.booking.amount,
            checkIn: alloc.booking.checkIn,
            checkOut: alloc.booking.checkOut,
          }
        : null,
    };
  }

  const conflicts = await Booking.find({ conflictStatus: 'overbooking_alert' })
    .populate('room', 'name roomType')
    .sort({ createdAt: -1 });

  return {
    startDate: safeStart,
    days: safeDays,
    dates,
    rooms: rooms.map((r) => ({
      _id: r._id,
      name: r.name,
      roomType: r.roomType,
      price: r.price,
      roomNumbers: r.roomNumbers,
      totalRooms: r.roomNumbers.length,
    })),
    allocations: allocationMap,
    conflicts,
  };
};

let schedulerHandle = null;

export const startChannelSyncScheduler = () => {
  if (schedulerHandle) return;
  const intervalMs = (Number(process.env.CHANNEL_SYNC_INTERVAL_MINUTES) || 5) * 60 * 1000;

  schedulerHandle = setInterval(async () => {
    try {
      await syncAllEnabledChannels('scheduler');
    } catch (err) {
      console.error('Channel sync scheduler error:', err.message);
    }
  }, intervalMs);

  // Run initial expired hold cleanup shortly after boot
  setTimeout(() => {
    releaseExpiredHolds().catch((err) => console.error('Initial hold cleanup error:', err.message));
  }, 3000);
};
