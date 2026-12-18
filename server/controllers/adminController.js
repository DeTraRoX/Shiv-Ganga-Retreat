import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import NightAllocation from '../models/NightAllocation.js';
import { releaseExpiredHolds, syncTodayAvailabilityCache } from '../services/allocationService.js';
import { getTodayDateString } from '../utils/helpers.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    await releaseExpiredHolds();

    const todayStr = getTodayDateString();
    const today = new Date(`${todayStr}T00:00:00.000Z`);
    const tomorrow = new Date(today);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

    const rooms = await Room.find({ isActive: true });
    for (const r of rooms) {
      await syncTodayAvailabilityCache(r._id);
    }
    const refreshedRooms = await Room.find({ isActive: true });

    const [
      totalBookings,
      todayCheckIns,
      todayCheckOuts,
      upcomingBookings,
      revenueResult,
      pendingPayments,
      channelBreakdown,
      conflictAlerts,
      occupiedTonightCount,
    ] = await Promise.all([
      Booking.countDocuments({ bookingStatus: { $ne: 'cancelled' } }),
      Booking.countDocuments({
        checkIn: { $gte: today, $lt: tomorrow },
        bookingStatus: { $in: ['confirmed', 'checked_in', 'pending'] },
      }),
      Booking.countDocuments({
        checkOut: { $gte: today, $lt: tomorrow },
        bookingStatus: { $in: ['confirmed', 'checked_in', 'completed'] },
      }),
      Booking.countDocuments({
        checkIn: { $gt: today },
        bookingStatus: 'confirmed',
      }),
      Booking.aggregate([
        { $match: { paymentStatus: 'paid', bookingStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Booking.countDocuments({
        paymentStatus: 'pending',
        bookingStatus: { $ne: 'cancelled' },
      }),
      Booking.aggregate([
        { $match: { bookingStatus: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: '$sourceChannel',
            count: { $sum: 1 },
            revenue: { $sum: '$amount' },
          },
        },
      ]),
      Booking.countDocuments({ conflictStatus: 'overbooking_alert' }),
      NightAllocation.countDocuments({ nightDate: todayStr }),
    ]);

    const totalRooms = refreshedRooms.reduce((sum, r) => sum + r.totalRooms, 0);
    const availableRooms = Math.max(0, totalRooms - occupiedTonightCount);
    const occupancyRate = totalRooms > 0 ? Math.round((occupiedTonightCount / totalRooms) * 100) : 0;
    const totalRevenue = revenueResult[0]?.total || 0;

    res.json({
      success: true,
      data: {
        totalBookings,
        todayCheckIns,
        todayCheckOuts,
        upcomingBookings,
        availableRooms,
        occupiedTonight: occupiedTonightCount,
        totalRooms,
        occupancyRate,
        totalRevenue,
        pendingPayments,
        conflictAlerts,
        channelBreakdown,
        roomsSummary: refreshedRooms.map((r) => ({
          _id: r._id,
          name: r.name,
          roomType: r.roomType,
          price: r.price,
          totalRooms: r.totalRooms,
          available: r.available,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getRecentBookings = async (req, res, next) => {
  try {
    await releaseExpiredHolds();
    const bookings = await Booking.find()
      .populate('room')
      .sort({ createdAt: -1 })
      .limit(12);
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
};
