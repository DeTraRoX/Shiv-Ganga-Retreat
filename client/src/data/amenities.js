import {
  Wifi,
  Car,
  UtensilsCrossed,
  Wind,
  Tv,
  Sparkles,
  ConciergeBell,
  ShieldCheck,
} from 'lucide-react';

export const amenities = [
  {
    id: 'ac-nonac',
    name: 'AC & Non-AC Rooms',
    description:
      'Choose between split Air-Conditioned rooms or naturally ventilated Non-AC rooms with ceiling fans.',
    icon: Wind,
  },
  {
    id: 'wifi',
    name: 'Complimentary Wi-Fi',
    description: 'Reliable high-speed wireless internet across all guest rooms and reception areas.',
    icon: Wifi,
  },
  {
    id: 'parking',
    name: 'Free On-Site Parking',
    description: 'Safe, convenient private parking space for cars, SUVs, and two-wheelers.',
    icon: Car,
  },
  {
    id: 'restaurant',
    name: 'In-House Restaurant',
    description: 'Freshly prepared vegetarian & North Indian meals served in our clean dining hall.',
    icon: UtensilsCrossed,
  },
  {
    id: 'tv',
    name: 'LED Television',
    description: 'Cable entertainment and news channels in every AC and Non-AC room.',
    icon: Tv,
  },
  {
    id: 'housekeeping',
    name: 'Daily Housekeeping',
    description: 'Sanitized linen, fresh towels, and thorough room upkeep every day.',
    icon: Sparkles,
  },
  {
    id: 'reception',
    name: '24/7 Front Desk',
    description: 'Round-the-clock check-in assistance, travel guidance, and AIIMS route help.',
    icon: ConciergeBell,
  },
  {
    id: 'hot-water',
    name: '24x7 Hot Water & Power',
    description: 'Attached bathrooms with geysers and dependable power backup throughout your stay.',
    icon: ShieldCheck,
  },
];
