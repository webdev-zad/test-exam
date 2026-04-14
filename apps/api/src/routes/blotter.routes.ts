import { Router } from 'express';
import * as blotterController from '../controllers/blotter.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { ensureTenant } from '../middleware/tenant.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createBlotterSchema,
  updateBlotterSchema,
  updateBlotterStatusSchema,
  addHearingSchema,
  blotterQuerySchema,
  blotterIdParamSchema,
} from '../validators/blotter.validators';

const router = Router();

router.use(authenticate, ensureTenant);

router.get(
  '/',
  validate({ query: blotterQuerySchema }),
  blotterController.getBlotters
);

router.get('/stats', blotterController.getBlotterStats);
router.get('/report', blotterController.generateReport);

router.get(
  '/:id',
  validate({ params: blotterIdParamSchema }),
  blotterController.getBlotterById
);

router.post(
  '/',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY', 'KAGAWAD'),
  validate({ body: createBlotterSchema }),
  blotterController.createBlotter
);

router.put(
  '/:id',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY', 'KAGAWAD'),
  validate({ params: blotterIdParamSchema, body: updateBlotterSchema }),
  blotterController.updateBlotter
);

router.patch(
  '/:id/status',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY', 'KAGAWAD'),
  validate({ params: blotterIdParamSchema, body: updateBlotterStatusSchema }),
  blotterController.updateBlotterStatus
);

router.post(
  '/:id/hearings',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY', 'KAGAWAD'),
  validate({ params: blotterIdParamSchema, body: addHearingSchema }),
  blotterController.addHearing
);

export default router;
