import { Router } from 'express';
import * as officialController from '../controllers/official.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { ensureTenant } from '../middleware/tenant.middleware';

const router = Router();

router.use(authenticate, ensureTenant);

router.get('/', officialController.getOfficials);

router.get('/:id', officialController.getOfficialById);

router.post(
  '/',
  requireRole('ADMIN', 'CAPTAIN'),
  officialController.createOfficial
);

router.put(
  '/:id',
  requireRole('ADMIN', 'CAPTAIN'),
  officialController.updateOfficial
);

router.delete(
  '/:id',
  requireRole('ADMIN', 'CAPTAIN'),
  officialController.deleteOfficial
);

export default router;
