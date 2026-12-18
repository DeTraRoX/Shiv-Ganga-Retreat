import { AppError } from '../middleware/errorHandler.js';
import { getAvailableUnitsForRange } from './allocationService.js';

export const getBookedRoomCount = async (room, checkIn, checkOut, excludeBookingId = null) => {
  const availability = await getAvailableUnitsForRange(room, checkIn, checkOut, excludeBookingId);
  return availability.totalRooms - availability.availableCount;
};

export const checkRoomAvailability = async (
  room,
  checkIn,
  checkOut,
  numberOfRooms,
  excludeBookingId = null
) => {
  const availability = await getAvailableUnitsForRange(room, checkIn, checkOut, excludeBookingId);

  if (numberOfRooms > availability.availableCount) {
    throw new AppError(
      availability.availableCount <= 0
        ? 'Room is not available for the selected dates'
        : `Only ${availability.availableCount} room(s) available for selected dates`,
      409
    );
  }

  return availability.availableCount;
};
