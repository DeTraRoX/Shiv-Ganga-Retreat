import Room from '../models/Room.js';
import User from '../models/User.js';
import { ensureDefaultChannels } from './channelManagerService.js';

export const DEFAULT_ROOMS = [
  {
    roomType: 'AC',
    slug: 'ac-room',
    name: 'AC Room',
    tagline: 'Climate-controlled comfort near AIIMS Rishikesh',
    description:
      'Spacious, well-appointed air-conditioned room featuring a comfortable double bed, split AC, flat-screen TV, wardrobe, 24-hour hot & cold water, and serene ambiance at Hotel Shiv Ganga Retreat on AIIMS Road, Rishikesh.',
    price: 1999,
    compareAtPrice: 2499,
    capacity: 2,
    bedType: 'Queen / Double Bed',
    roomSize: '230 sq.ft',
    amenities: [
      'Split Air Conditioning',
      'Free High-Speed Wi-Fi',
      'LED Television',
      '24x7 Hot Water',
      'Wooden Wardrobe',
      'Daily Housekeeping',
      'In-Room Dining Service',
      'Mineral Water & Toiletries',
    ],
    highlights: [
      'Split AC with individual temperature control',
      'Ideal for families, AIIMS visitors & summer stays',
      'Attached modern bathroom with geyser',
      'Complimentary Wi-Fi & parking access',
    ],
    images: ['/images/hotel/room-deluxe.jpg', '/images/hotel/room-premium-collage.jpg'],
    roomNumbers: ['101', '102', '103', '104', '105', '106', '107', '108', '109', '110', '111', '112'],
    totalRooms: 12,
    available: 12,
  },
  {
    roomType: 'NON_AC',
    slug: 'non-ac-room',
    name: 'Non AC Room',
    tagline: 'Clean, airy & budget-friendly Himalayan stay',
    description:
      'Cozy, naturally ventilated Non AC room with comfortable double bedding, high-speed ceiling fan, LED television, wardrobe, 24-hour hot water, and daily housekeeping — ideal for pilgrims, solo travelers, and budget-conscious stays in Rishikesh.',
    price: 1299,
    compareAtPrice: 1699,
    capacity: 2,
    bedType: 'Double Bed',
    roomSize: '200 sq.ft',
    amenities: [
      'High-Speed Ceiling Fan',
      'Free High-Speed Wi-Fi',
      'LED Television',
      '24x7 Hot Water',
      'Wooden Wardrobe',
      'Daily Housekeeping',
      'In-Room Dining Service',
      'Fresh Linen & Towels',
    ],
    highlights: [
      'Cross-ventilated airy rooms with ceiling fan',
      'Best value stay near AIIMS Road & Triveni Ghat',
      'Attached private bathroom with hot water',
      'Complimentary Wi-Fi & parking access',
    ],
    images: ['/images/hotel/room-standard.jpg', '/images/hotel/room-suite-collage.jpg'],
    roomNumbers: ['201', '202', '203', '204', '205', '206', '207', '208', '209', '210'],
    totalRooms: 10,
    available: 10,
  },
];

/**
 * Idempotent startup seed: creates AC & Non AC rooms, OTA channels, and initial admin
 * only when missing, so fresh cloud deployments (e.g. Render Free tier without Shell) work immediately.
 */
export const ensureInitialSeed = async () => {
  const roomCount = await Room.countDocuments();
  if (roomCount === 0) {
    await Room.insertMany(DEFAULT_ROOMS);
    console.log('Auto-seeded default AC Room and Non AC Room inventory');
  }

  await ensureDefaultChannels();

  const adminCount = await User.countDocuments({ role: 'admin' });
  if (adminCount === 0) {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@hotelshivgangaretreat.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeThisPassword123!';
    await User.create({
      name: process.env.ADMIN_NAME || 'Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    console.log(`Auto-created initial admin account: ${adminEmail}`);
  }
};
