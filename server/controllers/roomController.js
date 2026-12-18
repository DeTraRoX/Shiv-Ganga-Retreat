import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import Room from '../models/Room.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  getAvailableUnitsForRange,
  syncTodayAvailabilityCache,
} from '../services/allocationService.js';
import { calculateNights } from '../utils/helpers.js';

const hasAdminHeader = (req) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) return false;
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    return decoded?.role === 'admin';
  } catch {
    return false;
  }
};

export const getRooms = async (req, res, next) => {
  try {
    const { checkIn, checkOut, guests, roomType } = req.query;
    const filter = { isActive: true };
    const isAdmin = hasAdminHeader(req);

    if (guests) {
      filter.capacity = { $gte: Number(guests) };
    }
    if (roomType) {
      const normalized = String(roomType).toUpperCase();
      if (normalized === 'AC' || normalized === 'NON_AC') {
        filter.roomType = normalized;
      }
    }

    const rooms = await Room.find(filter).sort({ price: -1 });

    const roomsWithAvailability = await Promise.all(
      rooms.map(async (room) => {
        await syncTodayAvailabilityCache(room._id);
        const roomObj = room.toObject();
        if (checkIn && checkOut) {
          const nights = calculateNights(checkIn, checkOut);
          if (nights <= 0) {
            roomObj.availableForDates = 0;
          } else {
            const avail = await getAvailableUnitsForRange(room, checkIn, checkOut);
            roomObj.availableForDates = avail.availableCount;
            if (isAdmin) roomObj.availableRoomNumbers = avail.availableRoomNumbers;
          }
        } else {
          roomObj.availableForDates = room.available;
        }
        if (!isAdmin) {
          delete roomObj.roomNumbers;
        }
        return roomObj;
      })
    );

    res.json({
      success: true,
      count: roomsWithAvailability.length,
      data: roomsWithAvailability,
    });
  } catch (err) {
    next(err);
  }
};

export const getRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isAdmin = hasAdminHeader(req);
    let room = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      room = await Room.findById(id);
    }
    if (!room) {
      room = await Room.findOne({ slug: String(id).toLowerCase(), isActive: true });
    }
    if (!room || !room.isActive) {
      throw new AppError('Room not found', 404);
    }

    await syncTodayAvailabilityCache(room._id);
    const roomObj = room.toObject();
    const { checkIn, checkOut } = req.query;

    if (checkIn && checkOut) {
      const nights = calculateNights(checkIn, checkOut);
      if (nights <= 0) {
        roomObj.availableForDates = 0;
      } else {
        const avail = await getAvailableUnitsForRange(room, checkIn, checkOut);
        roomObj.availableForDates = avail.availableCount;
        if (isAdmin) roomObj.availableRoomNumbers = avail.availableRoomNumbers;
      }
    } else {
      roomObj.availableForDates = room.available;
    }

    if (!isAdmin) {
      delete roomObj.roomNumbers;
    }

    res.json({ success: true, data: roomObj });
  } catch (err) {
    next(err);
  }
};

export const createRoom = async (req, res, next) => {
  try {
    const { roomType } = req.body;
    if (!['AC', 'NON_AC'].includes(roomType)) {
      throw new AppError('Only AC and NON_AC room types are permitted', 400);
    }
    const existing = await Room.findOne({ roomType });
    if (existing) {
      throw new AppError(`${roomType} room category already exists`, 409);
    }
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, data: room });
  } catch (err) {
    next(err);
  }
};

export const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) throw new AppError('Room not found', 404);

    const allowedFields = [
      'name',
      'tagline',
      'description',
      'price',
      'compareAtPrice',
      'capacity',
      'bedType',
      'roomSize',
      'amenities',
      'highlights',
      'images',
      'roomNumbers',
      'isActive',
    ];

    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        room[key] = req.body[key];
      }
    }

    await room.save();
    await syncTodayAvailabilityCache(room._id);
    const updated = await Room.findById(room._id);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteRoom = async (req, res, next) => {
  try {
    throw new AppError(
      'Hotel Shiv Ganga Retreat maintains strictly two room categories (AC Room and Non AC Room). Edit or update availability instead of deleting.',
      400
    );
  } catch (err) {
    next(err);
  }
};
