import { Router } from 'express';
import { body } from 'express-validator';
import {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} from '../controllers/roomController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', getRooms);
router.get('/:id', getRoomById);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('roomType').isIn(['AC', 'NON_AC']).withMessage('roomType must be AC or NON_AC'),
    body('name').notEmpty().withMessage('Room name is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity is required'),
    body('bedType').notEmpty().withMessage('Bed type is required'),
    body('roomNumbers').isArray({ min: 1 }).withMessage('Physical room numbers are required'),
    validate,
  ],
  createRoom
);

router.put('/:id', protect, authorize('admin'), updateRoom);
router.delete('/:id', protect, authorize('admin'), deleteRoom);

export default router;
