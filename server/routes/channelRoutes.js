import { Router } from 'express';
import {
  createMaintenanceBlock,
  createManualChannelBooking,
  exportICalFeed,
  getAllotmentGrid,
  getChannelInventory,
  getChannelOverview,
  receiveChannelWebhook,
  removeMaintenanceBlock,
  resolveConflictBooking,
  simulateOtaWebhook,
  triggerChannelSync,
  triggerSyncAll,
  updateChannelConnection,
} from '../controllers/channelManagerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Public / Partner OTA endpoints (token / webhook secret protected)
router.get('/ical/:roomType/export.ics', exportICalFeed);
router.get('/ical/unit/:roomNumber/export.ics', exportICalFeed);
router.post('/webhook/:channelSlug', receiveChannelWebhook);
router.get('/inventory', getChannelInventory);

// Admin Channel Manager endpoints
router.use(protect, authorize('admin'));
router.get('/overview', getChannelOverview);
router.get('/grid', getAllotmentGrid);
router.put('/channels/:id', updateChannelConnection);
router.post('/channels/:id/sync', triggerChannelSync);
router.post('/sync-all', triggerSyncAll);
router.post('/manual-booking', createManualChannelBooking);
router.post('/maintenance-block', createMaintenanceBlock);
router.delete('/maintenance-block', removeMaintenanceBlock);
router.post('/simulate-ota', simulateOtaWebhook);
router.patch('/conflicts/:bookingId/resolve', resolveConflictBooking);

export default router;
