import mongoose from 'mongoose';

const nightAllocationSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    roomType: {
      type: String,
      enum: ['AC', 'NON_AC'],
      required: true,
    },
    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },
    nightDate: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    channel: {
      type: String,
      required: true,
      default: 'direct',
    },
    status: {
      type: String,
      enum: ['held', 'confirmed', 'maintenance'],
      required: true,
      default: 'held',
    },
    note: {
      type: String,
      default: '',
    },
    holdExpiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Atomic guarantee: no physical room number can ever be allocated twice on the same night
nightAllocationSchema.index({ room: 1, roomNumber: 1, nightDate: 1 }, { unique: true });
nightAllocationSchema.index({ nightDate: 1, roomType: 1 });
nightAllocationSchema.index({ booking: 1 });
nightAllocationSchema.index({ status: 1, holdExpiresAt: 1 });

const NightAllocation = mongoose.model('NightAllocation', nightAllocationSchema);
export default NightAllocation;
