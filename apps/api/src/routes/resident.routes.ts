import { Router } from 'express';
import * as residentController from '../controllers/resident.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { ensureTenant } from '../middleware/tenant.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createResidentSchema,
  updateResidentSchema,
  residentQuerySchema,
  residentIdParamSchema,
} from '../validators/resident.validators';

const router = Router();

// All resident routes require authentication and tenant context
router.use(authenticate, ensureTenant);

router.get(
  '/',
  validate({ query: residentQuerySchema }),
  residentController.getResidents
);

router.get('/stats', residentController.getResidentStats);

router.get(
  '/:id',
  validate({ params: residentIdParamSchema }),
  residentController.getResidentById
);

router.post(
  '/',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY'),
  validate({ body: createResidentSchema }),
  residentController.createResident
);

router.put(
  '/:id',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY'),
  validate({ params: residentIdParamSchema, body: updateResidentSchema }),
  residentController.updateResident
);

router.patch(
  '/:id/archive',
  requireRole('ADMIN', 'CAPTAIN'),
  validate({ params: residentIdParamSchema }),
  residentController.archiveResident
);

export default router;
