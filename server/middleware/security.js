import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be set to a strong secret in production');
    }
    return secret || 'dev_fallback_secret_change_in_production';
  }
  return secret;
};

const getGuestBookingSecret = () => `${getJwtSecret()}:guest_booking_scope`;

/**
 * Strips MongoDB operator keys ($...) and dotted keys to block NoSQL injection.
 */
const cleanValue = (val) => {
  if (typeof val === 'string') {
    return val.replace(/\0/g, '');
  }
  if (Array.isArray(val)) {
    return val.map(cleanValue);
  }
  if (val && typeof val === 'object' && val.constructor === Object) {
    const cleaned = {};
    for (const [key, v] of Object.entries(val)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      cleaned[key] = cleanValue(v);
    }
    return cleaned;
  }
  return val;
};

export const sanitizeInputs = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = cleanValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = cleanValue(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = cleanValue(req.params);
  }
  next();
};

export const signGuestBookingToken = (booking) =>
  jwt.sign(
    {
      sub: booking._id.toString(),
      bookingId: booking.bookingId,
      scope: 'guest_booking',
    },
    getGuestBookingSecret(),
    { expiresIn: '30d' }
  );

export const verifyGuestBookingToken = (token) => {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, getGuestBookingSecret());
    if (decoded?.scope !== 'guest_booking') return null;
    return decoded;
  } catch {
    return null;
  }
};

export const extractGuestToken = (req) =>
  req.headers['x-booking-token'] || req.query.token || req.body?.bookingToken || '';

/**
 * Authorizes either an authenticated Admin JWT or a scoped Guest Booking Access Token
 * matching the requested booking (:id or :bookingId or body.bookingId).
 */
export const protectGuestOrAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const adminToken = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(adminToken, getJwtSecret());
        const user = await User.findById(decoded.id);
        if (user && user.role === 'admin') {
          req.user = user;
          req.isAdmin = true;
          return next();
        }
      } catch {
        // Fall through to guest token verification
      }
    }

    const guestToken = extractGuestToken(req);
    const decodedGuest = verifyGuestBookingToken(guestToken);
    if (!decodedGuest) {
      return res.status(401).json({
        success: false,
        message: 'Authorized booking access token required',
      });
    }

    const requestedId = req.params.id || req.body?.bookingId;
    const requestedRef = req.params.bookingId;

    if (requestedId && decodedGuest.sub !== String(requestedId)) {
      return res.status(403).json({
        success: false,
        message: 'Token does not match this booking',
      });
    }
    if (requestedRef && decodedGuest.bookingId !== String(requestedRef).toUpperCase()) {
      return res.status(403).json({
        success: false,
        message: 'Token does not match this booking reference',
      });
    }

    req.guestAuth = decodedGuest;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
};

export const escapeRegex = (str = '') =>
  String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
