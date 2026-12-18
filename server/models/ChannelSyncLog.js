import mongoose from 'mongoose';

const channelSyncLogSchema = new mongoose.Schema(
  {
    channel: { type: String, required: true },
    direction: {
      type: String,
      enum: ['inbound_ical', 'outbound_ical', 'webhook', 'manual', 'scheduler'],
      required: true,
    },
    roomType: { type: String, default: 'ALL' },
    status: {
      type: String,
      enum: ['success', 'partial', 'conflict', 'error'],
      required: true,
    },
    eventsProcessed: { type: Number, default: 0 },
    bookingsCreated: { type: Number, default: 0 },
    bookingsUpdated: { type: Number, default: 0 },
    bookingsCancelled: { type: Number, default: 0 },
    conflictsDetected: { type: Number, default: 0 },
    message: { type: String, default: '' },
    details: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

channelSyncLogSchema.index({ createdAt: -1 });
channelSyncLogSchema.index({ channel: 1, createdAt: -1 });

const ChannelSyncLog = mongoose.model('ChannelSyncLog', channelSyncLogSchema);
export default ChannelSyncLog;
