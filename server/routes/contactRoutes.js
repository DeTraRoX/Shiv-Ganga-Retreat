import { Router } from 'express';
import { body } from 'express-validator';
import { submitContact, getContactMessages } from '../controllers/contactController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('subject').notEmpty().withMessage('Subject is required'),
    body('message').notEmpty().withMessage('Message is required'),
    validate,
  ],
  submitContact
);

router.get('/', protect, authorize('admin'), getContactMessages);

export default router;
