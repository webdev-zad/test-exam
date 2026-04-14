import { Router } from 'express';
import * as settingsController from '../controllers/settings.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { ensureTenant } from '../middleware/tenant.middleware';

const router = Router();

router.use(authenticate, ensureTenant);

router.get('/barangay', settingsController.getBarangaySettings);

router.put(
  '/barangay',
  requireRole('ADMIN', 'CAPTAIN'),
  settingsController.updateBarangaySettings
);

router.get('/users', requireRole('ADMIN'), settingsController.getUsers);

router.post(
  '/users',
  requireRole('ADMIN'),
  settingsController.inviteUser
);

router.put(
  '/users/:id',
  requireRole('ADMIN'),
  settingsController.updateUser
);

export default router;
