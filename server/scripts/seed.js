import 'dotenv/config';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';
import NightAllocation from '../models/NightAllocation.js';
import ChannelSyncLog from '../models/ChannelSyncLog.js';
import { ensureInitialSeed } from '../services/bootstrapService.js';

const seed = async () => {
  try {
    await connectDB();

    await NightAllocation.deleteMany({});
    await Booking.deleteMany({});
    await ChannelSyncLog.deleteMany({});
    await Room.deleteMany({});
    await User.deleteMany({ role: 'admin' });

    await ensureInitialSeed();

    console.log('Database seeded successfully');
    console.log('Room Types (2): AC Room (101-112), Non AC Room (201-210)');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
