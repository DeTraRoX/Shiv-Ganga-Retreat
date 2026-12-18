import mongoose from 'mongoose';

const icalImportSchema = new mongoose.Schema(
  {
    roomType: { type: String, enum: ['AC', 'NON_AC'], required: true },
    roomNumber: { type: String, default: '' }, // optional: blank = category-level feed, set = 1:1 unit feed
    url: { type: String, default: '', trim: true },
    lastSyncedAt: { type: Date, default: null },
    lastStatus: { type: String, default: 'never' },
    lastError: { type: String, default: '' },
  },
  { _id: false }
);

const channelConnectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      enum: ['booking_com', 'makemytrip', 'goibibo', 'agoda', 'airbnb', 'expedia', 'other_ota'],
    },
    isEnabled: { type: Boolean, default: true },
    syncMode: {
      type: String,
      enum: ['ical', 'webhook', 'both'],
      default: 'both',
    },
    commissionPercent: { type: Number, default: 15, min: 0, max: 50 },
    exportToken: { type: String, required: true },
    webhookSecret: { type: String, required: true },
    icalImports: [icalImportSchema],
    autoAllotRooms: { type: Boolean, default: true },
    syncIntervalMinutes: { type: Number, default: 15, min: 1 },
    lastSyncedAt: { type: Date, default: null },
    totalSyncedBookings: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const ChannelConnection = mongoose.model('ChannelConnection', channelConnectionSchema);
export default ChannelConnection;
