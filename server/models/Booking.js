import mongoose from 'mongoose';

export const CHANNEL_SOURCES = [
  'direct',
  'booking_com',
  'makemytrip',
  'goibibo',
  'agoda',
  'airbnb',
  'expedia',
  'walk_in',
  'phone',
  'other_ota',
];

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sourceChannel: {
      type: String,
      enum: CHANNEL_SOURCES,
      default: 'direct',
    },
    externalBookingId: { type: String, trim: true, default: null },
    guestName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    roomType: { type: String, enum: ['AC', 'NON_AC'], required: true },
    assignedRoomNumbers: [{ type: String, trim: true }],
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1 },
    numberOfRooms: { type: Number, required: true, min: 1 },
    numberOfNights: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    otaCommission: { type: Number, default: 0 },
    amount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'pay_at_hotel', 'ota_prepaid', 'cash_upi'],
      default: 'razorpay',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    bookingStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'checked_in', 'completed', 'cancelled'],
      default: 'pending',
    },
    holdExpiresAt: { type: Date, default: null },
    conflictStatus: {
      type: String,
      enum: ['none', 'overbooking_alert', 'resolved'],
      default: 'none',
    },
    conflictNote: { type: String, default: '' },
    specialRequests: { type: String, default: '' },
    notes: { type: String, default: '' },
    cancelledAt: { type: Date, default: null },
    cancelledBy: {
      type: String,
      enum: ['guest', 'admin', 'channel', 'system', null],
      default: null,
    },
    cancellationReason: { type: String, default: '' },
    refundAmount: { type: Number, default: 0 },
    retentionAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

bookingSchema.index({ email: 1 });
bookingSchema.index({ checkIn: 1, checkOut: 1 });
bookingSchema.index({ room: 1, checkIn: 1, checkOut: 1 });
bookingSchema.index({ paymentStatus: 1, bookingStatus: 1 });
bookingSchema.index({ sourceChannel: 1, createdAt: -1 });
bookingSchema.index({ conflictStatus: 1 });
bookingSchema.index(
  { sourceChannel: 1, externalBookingId: 1 },
  {
    unique: true,
    partialFilterExpression: { externalBookingId: { $type: 'string' } },
  }
);

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
