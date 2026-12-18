export const hotelInfo = {
  name: 'Hotel Shiv Ganga Retreat',
  shortName: 'Shiv Ganga Retreat',
  tagline: 'Peaceful Himalayan Hospitality Near AIIMS Rishikesh',
  description:
    'Welcome to Hotel Shiv Ganga Retreat on AIIMS Road, Rishikesh — offering spotless AC and Non AC rooms, an on-site dining restaurant, free Wi-Fi, and dedicated parking. Ideal for AIIMS visitors, families, pilgrims, and Uttarakhand travelers.',
  location: 'Rishikesh, Uttarakhand, India',
  addressLine1: 'Virpur Khurd Pashulok, AIIMS Road',
  addressLine2: 'Rishikesh, Uttarakhand 249201, India',
  address: 'Virpur Khurd Pashulok, AIIMS Road, Rishikesh, Uttarakhand 249201, India',
  coordinates: { lat: 30.0772, lng: 78.2823 },
  phone: '+91 94109 01802',
  whatsapp: '+91 94109 01802',
  email: 'reservations@hotelshivgangaretreat.com',
  checkIn: '12:00 PM',
  checkOut: '11:00 AM',
  website: 'https://hotelshivgangaretreat.com',
  directionsUrl: 'https://maps.app.goo.gl/QdawvpnmHm92kCJx9',
  logo: '/images/hotel/logo.jpg',
  social: {
    facebook: '',
    instagram: '',
    twitter: '',
  },
  policies: {
    cancellation:
      'Free cancellation up to 48 hours before check-in (12:00 PM). Cancellations made within 48 hours of check-in or no-shows may incur a 1-night retention charge.',
    privacy:
      'We respect your privacy and protect your personal information in accordance with applicable Indian data protection guidelines. All online payments are encrypted and processed via Razorpay.',
    terms:
      'Valid government-issued photo ID (Aadhaar, Passport, Driving License, or Voter ID) is mandatory for all adult guests at check-in. Standard check-in is 12:00 PM and check-out is 11:00 AM.',
  },
};

export const seoDefaults = {
  siteName: 'Hotel Shiv Ganga Retreat',
  defaultTitle: 'Hotel Shiv Ganga Retreat | AC & Non AC Hotel near AIIMS Rishikesh',
  defaultDescription:
    'Book AC and Non AC rooms directly at Hotel Shiv Ganga Retreat on AIIMS Road, Rishikesh. Best direct rates, instant room allotment, on-site restaurant, Wi-Fi & parking.',
  keywords:
    'Hotel Shiv Ganga Retreat, hotel near AIIMS Rishikesh, Rishikesh hotel booking, AC room in Rishikesh, Non AC room in Rishikesh, budget hotel in Rishikesh, family hotel AIIMS Road Rishikesh, hotel near Triveni Ghat Rishikesh, Uttarakhand hotel',
};

export const nearbyLandmarks = [
  {
    name: 'AIIMS Rishikesh',
    distance: '1.2 km',
    time: '3 mins drive',
    category: 'Medical & Transit',
    detail: 'Walking/short auto distance on AIIMS Road for patients, attendants, and visiting faculty.',
  },
  {
    name: 'Rishikesh Railway Station',
    distance: '4.5 km',
    time: '10 mins drive',
    category: 'Railway',
    detail: 'Direct road connectivity to Rishikesh & Yog Nagari Rishikesh railway stations.',
  },
  {
    name: 'Triveni Ghat (Ganga Aarti)',
    distance: '5.5 km',
    time: '12 mins drive',
    category: 'Spiritual',
    detail: 'Attend the iconic evening Maha Ganga Aarti on the sacred banks of the Ganga.',
  },
  {
    name: 'Ram Jhula & Parmarth Niketan',
    distance: '8.5 km',
    time: '20 mins drive',
    category: 'Yoga & Ashrams',
    detail: 'Easy access to ashrams, cafes, and yoga centers across Swargashram.',
  },
  {
    name: 'Laxman Jhula & Tapovan',
    distance: '10 km',
    time: '25 mins drive',
    category: 'Adventure',
    detail: 'Hub for river rafting, bungee jumping, and Himalayan cafes.',
  },
  {
    name: 'Dehradun Jolly Grant Airport',
    distance: '19 km',
    time: '30 mins drive',
    category: 'Airport',
    detail: 'Convenient highway route via Bhaniawala–Rishikesh Road.',
  },
];

export const faqs = [
  {
    question: 'What room types are available at Hotel Shiv Ganga Retreat?',
    answer:
      'We offer two carefully maintained room categories: spacious Air-Conditioned (AC) Rooms with split AC and comfortable Non AC Rooms with high-speed ceiling fans and cross ventilation. Both include attached private bathrooms, 24x7 hot water, LED TV, and complimentary Wi-Fi.',
  },
  {
    question: 'How far is Hotel Shiv Ganga Retreat from AIIMS Rishikesh?',
    answer:
      'Our hotel is located directly on AIIMS Road in Virpur Khurd Pashulok, approximately 1.2 km (2 to 3 minutes) from AIIMS Rishikesh, making it one of the closest comfortable stays for visitors and families.',
  },
  {
    question: 'Why should I book directly on this website instead of third-party sites?',
    answer:
      'Direct bookings receive our lowest guaranteed rate without OTA middleman markups, instant physical room allotment with zero double-booking risk via our live channel manager, and flexible 48-hour free cancellation.',
  },
  {
    question: 'What payment methods are accepted for online booking?',
    answer:
      'We accept UPI (Google Pay, PhonePe, Paytm, BHIM), Debit & Credit Cards (Visa, Mastercard, RuPay), NetBanking, and Wallets via our encrypted Razorpay checkout with instant booking confirmation.',
  },
  {
    question: 'What are the check-in and check-out timings, and is parking available?',
    answer:
      'Standard check-in is 12:00 PM and check-out is 11:00 AM. Complimentary on-site parking and a family restaurant serving freshly prepared meals are available for all guests.',
  },
];

export const testimonials = [
  {
    name: 'Rajesh Sharma',
    origin: 'New Delhi · Family Stay (AC Room)',
    quote:
      'Spotless rooms, calm location right near AIIMS Road, and genuinely helpful front-desk staff. Booking directly gave us instant room confirmation.',
  },
  {
    name: 'Priya Nautiyal',
    origin: 'Dehradun · Weekend Pilgrimage',
    quote:
      'Clean bathrooms with 24-hour hot water and home-style food at the in-house restaurant. Easy auto ride to Triveni Ghat for evening Ganga Aarti.',
  },
  {
    name: 'Amit Verma',
    origin: 'Lucknow · Solo Traveler (Non AC Room)',
    quote:
      'Best value Non AC room in Rishikesh. Safe parking for my car, fast Wi-Fi for remote work, and peaceful sleep away from main-road traffic.',
  },
];

export const getTelLink = () => `tel:${hotelInfo.phone.replace(/\s/g, '')}`;

export const getWhatsAppLink = (message = '') => {
  const number = hotelInfo.whatsapp.replace(/[^0-9]/g, '');
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
};

export const getDirectionsLink = () => hotelInfo.directionsUrl;

export const getMapsEmbedUrl = () =>
  import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL ||
  `https://maps.google.com/maps?q=${encodeURIComponent(hotelInfo.address)}&z=15&output=embed`;

export const getStructuredAddress = () => ({
  '@type': 'PostalAddress',
  streetAddress: hotelInfo.addressLine1,
  addressLocality: 'Rishikesh',
  addressRegion: 'Uttarakhand',
  postalCode: '249201',
  addressCountry: 'IN',
});
