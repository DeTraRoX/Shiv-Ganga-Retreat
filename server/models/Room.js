import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomType: {
      type: String,
      enum: ['AC', 'NON_AC'],
      required: true,
      unique: true,
    },
    slug: {
      type: String,
      enum: ['ac-room', 'non-ac-room'],
      required: true,
      unique: true,
    },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, default: '' },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: 0, min: 0 },
    capacity: { type: Number, required: true, min: 1 },
    bedType: { type: String, required: true },
    roomSize: { type: String, default: '220 sq.ft' },
    amenities: [{ type: String }],
    highlights: [{ type: String }],
    images: [{ type: String }],
    roomNumbers: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one physical room number is required',
      },
    },
    totalRooms: { type: Number, required: true, min: 1 },
    available: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

roomSchema.pre('validate', function (next) {
  if (Array.isArray(this.roomNumbers) && this.roomNumbers.length > 0) {
    this.roomNumbers = [...new Set(this.roomNumbers.map((n) => String(n).trim()).filter(Boolean))];
    this.totalRooms = this.roomNumbers.length;
    if (this.available === undefined || this.available > this.totalRooms) {
      this.available = this.totalRooms;
    }
  }
  next();
});

roomSchema.index({ price: 1 });
roomSchema.index({ isActive: 1 });

const Room = mongoose.model('Room', roomSchema);
export default Room;
