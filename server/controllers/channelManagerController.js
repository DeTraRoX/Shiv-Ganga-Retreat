import Room from '../models/Room.js';
import Booking from '../models/Booking.js';
import ChannelConnection from '../models/ChannelConnection.js';
import ChannelSyncLog from '../models/ChannelSyncLog.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  blockRoomMaintenance,
  getAvailableUnitsForRange,
  reassignBookingRooms,
  releaseBookingAllocations,
  unblockRoomMaintenance,
} from '../services/allocationService.js';
import {
  ensureDefaultChannels,
  generateOutboundICal,
  getRoomAllotmentGrid,
  ingestChannelReservation,
  syncAllEnabledChannels,
  syncChannelICalImport,
} from '../services/channelManagerService.js';
import { generateSecureToken, getTodayDateString } from '../utils/helpers.js';

export const getChannelOverview = async (req, res, next) => {
  try {
    const channels = await ensureDefaultChannels();
    const [logs, conflicts, channelStats, rooms] = await Promise.all([
      ChannelSyncLog.find().sort({ createdAt: -1 }).limit(30),
      Booking.find({ conflictStatus: 'overbooking_alert' })
        .populate('room', 'name roomType roomNumbers')
        .sort({ createdAt: -1 }),
      Booking.aggregate([
        { $match: { bookingStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: '$sourceChannel',
            bookings: { $sum: 1 },
            roomsSold: { $sum: '$numberOfRooms' },
            revenue: { $sum: '$amount' },
          },
        },
      ]),
      Room.find({ isActive: true }).sort({ roomType: 1 }),
    ]);

    res.json({
      success: true,
      data: {
        channels,
        logs,
        conflicts,
        channelStats,
        rooms: rooms.map((r) => ({
          _id: r._id,
          name: r.name,
          roomType: r.roomType,
          slug: r.slug,
          roomNumbers: r.roomNumbers,
          price: r.price,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAllotmentGrid = async (req, res, next) => {
  try {
    const { startDate, days = 14 } = req.query;
    const grid = await getRoomAllotmentGrid(startDate || getTodayDateString(), Number(days));
    res.json({ success: true, data: grid });
  } catch (err) {
    next(err);
  }
};

export const updateChannelConnection = async (req, res, next) => {
  try {
    const channel = await ChannelConnection.findById(req.params.id);
    if (!channel) throw new AppError('Channel connection not found', 404);

    const { isEnabled, syncMode, commissionPercent, icalImports, syncIntervalMinutes, regenerateTokens } =
      req.body;

    if (typeof isEnabled === 'boolean') channel.isEnabled = isEnabled;
    if (syncMode) channel.syncMode = syncMode;
    if (commissionPercent !== undefined) channel.commissionPercent = Number(commissionPercent);
    if (syncIntervalMinutes !== undefined) channel.syncIntervalMinutes = Number(syncIntervalMinutes);
    if (Array.isArray(icalImports)) {
      channel.icalImports = icalImports.map((imp) => ({
        roomType: imp.roomType,
        roomNumber: imp.roomNumber || '',
        url: String(imp.url || '').trim(),
        lastSyncedAt: imp.lastSyncedAt || null,
        lastStatus: imp.lastStatus || 'never',
        lastError: imp.lastError || '',
      }));
    }
    if (regenerateTokens) {
      channel.exportToken = generateSecureToken(16);
      channel.webhookSecret = generateSecureToken(20);
    }

    await channel.save();
    res.json({ success: true, data: channel });
  } catch (err) {
    next(err);
  }
};

export const triggerChannelSync = async (req, res, next) => {
  try {
    const channel = await ChannelConnection.findById(req.params.id);
    if (!channel) throw new AppError('Channel not found', 404);

    const results = [];
    for (const imp of channel.icalImports) {
      if (imp.url) {
        const log = await syncChannelICalImport(channel, imp, 'manual');
        results.push(log);
      }
    }

    res.json({
      success: true,
      message:
        results.length > 0
          ? `Synced ${results.length} feed(s) for ${channel.name}`
          : `No iCal import URLs configured for ${channel.name}`,
      data: results,
    });
  } catch (err) {
    next(err);
  }
};

export const triggerSyncAll = async (req, res, next) => {
  try {
    const results = await syncAllEnabledChannels('manual');
    res.json({
      success: true,
      message: `Completed sync across ${results.length} configured feed(s)`,
      data: results,
    });
  } catch (err) {
    next(err);
  }
};

export const createManualChannelBooking = async (req, res, next) => {
  try {
    const {
      sourceChannel = 'walk_in',
      externalBookingId,
      roomType,
      roomId,
      checkIn,
      checkOut,
      numberOfRooms = 1,
      guests = 2,
      guestName,
      email = 'walkin@hotelshivgangaretreat.com',
      phone,
      amount,
      paymentMethod = 'cash_upi',
      paymentStatus = 'paid',
      preferredRoomNumbers = [],
      specialRequests = '',
    } = req.body;

    if (!guestName || !phone || !checkIn || !checkOut) {
      throw new AppError('Guest name, phone, check-in, and check-out are required', 400);
    }

    const result = await ingestChannelReservation({
      channelSlug: sourceChannel,
      externalBookingId: externalBookingId || null,
      roomType,
      roomId,
      checkIn,
      checkOut,
      numberOfRooms: Number(numberOfRooms),
      guests: Number(guests),
      guestName,
      email,
      phone,
      amount: amount !== undefined && amount !== '' ? Number(amount) : undefined,
      paymentMethod,
      paymentStatus,
      preferredRoomNumbers: Array.isArray(preferredRoomNumbers) ? preferredRoomNumbers : [],
      specialRequests,
      notes: `Created via Admin Channel Manager (${sourceChannel})`,
    });

    if (result.conflict) {
      throw new AppError(
        result.message || 'Selected room(s) are already booked for these dates',
        409
      );
    }

    await ChannelSyncLog.create({
      channel: sourceChannel,
      direction: 'manual',
      roomType: result.booking?.roomType || roomType || 'ALL',
      status: 'success',
      eventsProcessed: 1,
      bookingsCreated: 1,
      message: `Allotted room(s) ${result.booking?.assignedRoomNumbers?.join(', ')} to ${guestName} (${sourceChannel})`,
    });

    res.status(201).json({ success: true, data: result.booking });
  } catch (err) {
    next(err);
  }
};

export const createMaintenanceBlock = async (req, res, next) => {
  try {
    const { roomId, roomNumber, checkIn, checkOut, note } = req.body;
    const room = await Room.findById(roomId);
    if (!room) throw new AppError('Room category not found', 404);

    const block = await blockRoomMaintenance({ room, roomNumber, checkIn, checkOut, note });
    res.status(201).json({ success: true, data: block });
  } catch (err) {
    next(err);
  }
};

export const removeMaintenanceBlock = async (req, res, next) => {
  try {
    const { roomId, roomNumber, checkIn, checkOut } = req.body;
    const deleted = await unblockRoomMaintenance({ roomId, roomNumber, checkIn, checkOut });
    res.json({ success: true, deleted });
  } catch (err) {
    next(err);
  }
};

/**
 * Real-time OTA Webhook endpoint:
 * POST /api/channel-manager/webhook/:channelSlug
 * Header: x-channel-secret: <channel.webhookSecret>
 */
export const receiveChannelWebhook = async (req, res, next) => {
  try {
    const { channelSlug } = req.params;
    const secret = req.headers['x-channel-secret'] || req.query.secret;

    const channel = await ChannelConnection.findOne({ slug: channelSlug });
    if (!channel || !channel.isEnabled) {
      throw new AppError('Channel is not active or not found', 404);
    }

    if (channel.webhookSecret !== secret) {
      throw new AppError('Invalid channel webhook secret', 401);
    }

    const {
      externalBookingId,
      roomType,
      checkIn,
      checkOut,
      numberOfRooms = 1,
      guests = 2,
      guestName,
      email,
      phone,
      amount,
      status = 'confirmed',
      specialRequests,
    } = req.body;

    if (!externalBookingId || !roomType || !checkIn || !checkOut) {
      throw new AppError(
        'externalBookingId, roomType (AC or NON_AC), checkIn, and checkOut are required',
        400
      );
    }

    const result = await ingestChannelReservation({
      channelSlug,
      externalBookingId,
      roomType,
      checkIn,
      checkOut,
      numberOfRooms,
      guests,
      guestName: guestName || `${channel.name} Guest`,
      email: email || `${channelSlug}@ota.hotelshivgangaretreat.com`,
      phone: phone || '0000000000',
      amount,
      status,
      specialRequests,
      notes: `Ingested via real-time ${channel.name} webhook`,
    });

    channel.lastSyncedAt = new Date();
    if (result.action === 'created') channel.totalSyncedBookings += 1;
    await channel.save();

    await ChannelSyncLog.create({
      channel: channelSlug,
      direction: 'webhook',
      roomType: String(roomType).toUpperCase(),
      status: result.conflict ? 'conflict' : 'success',
      eventsProcessed: 1,
      bookingsCreated: result.action === 'created' ? 1 : 0,
      bookingsUpdated: result.action === 'updated' ? 1 : 0,
      bookingsCancelled: result.action === 'cancelled' ? 1 : 0,
      conflictsDetected: result.conflict ? 1 : 0,
      message: result.conflict
        ? `OVERBOOKING PREVENTED for ${externalBookingId}: ${result.message}`
        : `Webhook ${result.action}: ${externalBookingId} -> Room(s) ${
            result.booking?.assignedRoomNumbers?.join(', ') || 'released'
          }`,
    });

    res.status(result.conflict ? 409 : 200).json({
      success: !result.conflict,
      action: result.action,
      conflict: result.conflict,
      assignedRoomNumbers: result.booking?.assignedRoomNumbers || [],
      booking: result.booking,
      message: result.message || 'Webhook processed',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Admin Simulator to test live OTA webhook arrival + atomic room allotment + double-booking defense.
 */
export const simulateOtaWebhook = async (req, res, next) => {
  try {
    const {
      channelSlug = 'booking_com',
      roomType = 'AC',
      checkIn,
      checkOut,
      numberOfRooms = 1,
      guestName = 'OTA Test Guest',
      externalBookingId,
    } = req.body;

    const extId = externalBookingId || `SIM-${Date.now().toString(36).toUpperCase()}`;
    const result = await ingestChannelReservation({
      channelSlug,
      externalBookingId: extId,
      roomType,
      checkIn,
      checkOut,
      numberOfRooms: Number(numberOfRooms),
      guestName,
      email: 'simulator@ota-test.com',
      phone: '+91 98765 43210',
      notes: 'Simulated OTA reservation from Admin Channel Manager',
    });

    await ChannelSyncLog.create({
      channel: channelSlug,
      direction: 'webhook',
      roomType,
      status: result.conflict ? 'conflict' : 'success',
      eventsProcessed: 1,
      bookingsCreated: result.action === 'created' ? 1 : 0,
      conflictsDetected: result.conflict ? 1 : 0,
      message: result.conflict
        ? `Simulation conflict prevented double-booking (${extId}): ${result.message}`
        : `Simulated ${channelSlug} booking ${extId} allotted room(s) ${result.booking?.assignedRoomNumbers?.join(', ')}`,
    });

    res.status(result.conflict ? 409 : 201).json({
      success: !result.conflict,
      action: result.action,
      conflict: result.conflict,
      data: result.booking,
      message: result.conflict
        ? `Double-booking prevented! ${result.message} Marked as conflict alert.`
        : `Allotted room(s) ${result.booking?.assignedRoomNumbers?.join(', ')} automatically.`,
    });
  } catch (err) {
    next(err);
  }
};

export const resolveConflictBooking = async (req, res, next) => {
  try {
    const { action, roomNumbers } = req.body; // action: 'reassign' | 'cancel' | 'mark_resolved'
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) throw new AppError('Booking not found', 404);

    if (action === 'cancel') {
      booking.bookingStatus = 'cancelled';
      booking.conflictStatus = 'resolved';
      booking.conflictNote = 'Cancelled to resolve overbooking conflict';
      await booking.save();
      await releaseBookingAllocations(booking._id);
      return res.json({ success: true, data: booking });
    }

    if (action === 'reassign' && Array.isArray(roomNumbers)) {
      const updated = await reassignBookingRooms(booking._id, roomNumbers);
      return res.json({ success: true, data: updated });
    }

    booking.conflictStatus = 'resolved';
    await booking.save();
    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

export const exportICalFeed = async (req, res, next) => {
  try {
    const { roomType, roomNumber } = req.params;
    const { token } = req.query;

    const channels = await ensureDefaultChannels();
    const validTokens = new Set(channels.map((c) => c.exportToken));
    if (process.env.CHANNEL_EXPORT_TOKEN) validTokens.add(process.env.CHANNEL_EXPORT_TOKEN);

    if (!token || !validTokens.has(token)) {
      throw new AppError('Invalid or missing iCal export token', 401);
    }

    const ics = await generateOutboundICal({ roomType, roomNumber });
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="shiv-ganga-${roomNumber || roomType}.ics"`
    );
    res.send(ics);
  } catch (err) {
    next(err);
  }
};

export const getChannelInventory = async (req, res, next) => {
  try {
    const secret = req.headers['x-channel-secret'] || req.query.secret;
    const authHeader = req.headers.authorization;
    let authorized = false;

    if (secret) {
      const match = await ChannelConnection.findOne({ webhookSecret: String(secret), isEnabled: true });
      if (match) authorized = true;
    }
    if (!authorized && authHeader?.startsWith('Bearer ')) {
      try {
        const jwtMod = await import('jsonwebtoken');
        const decoded = jwtMod.default.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        if (decoded?.role === 'admin') authorized = true;
      } catch {}
    }

    if (!authorized) {
      throw new AppError('Channel secret or admin authorization required', 401);
    }

    const { checkIn, checkOut } = req.query;
    if (!checkIn || !checkOut) {
      throw new AppError('checkIn and checkOut query parameters are required', 400);
    }

    const rooms = await Room.find({ isActive: true }).sort({ roomType: 1 });
    const inventory = await Promise.all(
      rooms.map(async (room) => {
        const avail = await getAvailableUnitsForRange(room, checkIn, checkOut);
        return {
          roomId: room._id,
          roomType: room.roomType,
          name: room.name,
          price: room.price,
          totalRooms: avail.totalRooms,
          available: avail.availableCount,
          availableRoomNumbers: avail.availableRoomNumbers,
        };
      })
    );

    res.json({ success: true, data: { checkIn, checkOut, inventory } });
  } catch (err) {
    next(err);
  }
};
