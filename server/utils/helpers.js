import crypto from 'crypto';

export const generateBookingId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SGR-${timestamp}-${random}`;
};

export const generateSecureToken = (bytes = 20) =>
  crypto.randomBytes(bytes).toString('hex');

/**
 * Normalize a Date or YYYY-MM-DD string to a pure UTC-midnight YYYY-MM-DD string
 * so local timezone offsets never shift check-in/check-out calendar dates.
 */
export const toDateString = (input) => {
  if (!input) return '';
  if (typeof input === 'string') {
    const match = input.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  }
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseUTCDate = (input) => {
  const str = toDateString(input);
  if (!str) return null;
  const [y, m, d] = str.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
};

export const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Returns every night date YYYY-MM-DD in [checkIn, checkOut).
 */
export const getNightDates = (checkIn, checkOut) => {
  const start = parseUTCDate(checkIn);
  const end = parseUTCDate(checkOut);
  if (!start || !end || end <= start) return [];

  const nights = [];
  const cursor = new Date(start);
  while (cursor < end) {
    nights.push(toDateString(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return nights;
};

export const calculateNights = (checkIn, checkOut) => getNightDates(checkIn, checkOut).length;

export const calculateBookingAmount = ({
  pricePerNight,
  numberOfNights,
  numberOfRooms,
  taxRate = 12,
  discount = 0,
}) => {
  const subtotal = Math.round(pricePerNight * numberOfNights * numberOfRooms);
  const taxAmount = Math.round(subtotal * (taxRate / 100));
  const amount = Math.max(0, subtotal + taxAmount - discount);
  return { subtotal, taxAmount, amount };
};

export const sanitizeString = (str) =>
  String(str || '')
    .replace(/[<>]/g, '')
    .trim();
