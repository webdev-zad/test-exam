import { Router } from 'express';
import * as auditController from '../controllers/audit.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { ensureTenant } from '../middleware/tenant.middleware';

const router = Router();

router.use(authenticate, ensureTenant);

router.get(
  '/',
  requireRole('ADMIN'),
  auditController.getLogs
);

router.get(
  '/:entity/:entityId',
  requireRole('ADMIN'),
  auditController.getEntityHistory
);

export default router;
