import ContactMessage from '../models/ContactMessage.js';
import { sanitizeString } from '../utils/helpers.js';

export const submitContact = async (req, res, next) => {
  try {
    const payload = {
      name: sanitizeString(req.body.name),
      email: String(req.body.email || '').trim().toLowerCase(),
      phone: sanitizeString(req.body.phone || ''),
      subject: sanitizeString(req.body.subject),
      message: sanitizeString(req.body.message),
    };

    const message = await ContactMessage.create(payload);
    res.status(201).json({
      success: true,
      message: 'Thank you for contacting us. We will respond shortly.',
      data: { id: message._id },
    });
  } catch (err) {
    next(err);
  }
};

export const getContactMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, count: messages.length, data: messages });
  } catch (err) {
    next(err);
  }
};
