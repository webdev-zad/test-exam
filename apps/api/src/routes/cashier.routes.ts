import { Router } from 'express';
import * as cashierController from '../controllers/cashier.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { ensureTenant } from '../middleware/tenant.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createORSchema,
  voidORSchema,
  cashierQuerySchema,
  cashierIdParamSchema,
  dailyCollectionQuerySchema,
  collectionReportQuerySchema,
  updateFeeConfigSchema,
} from '../validators/cashier.validators';

const router = Router();

router.use(authenticate, ensureTenant);

router.get(
  '/',
  validate({ query: cashierQuerySchema }),
  cashierController.getORs
);

router.get(
  '/daily',
  validate({ query: dailyCollectionQuerySchema }),
  cashierController.getDailyCollection
);

router.get(
  '/report',
  validate({ query: collectionReportQuerySchema }),
  cashierController.getCollectionReport
);

router.get('/fees', cashierController.getFeeConfig);

router.post(
  '/',
  requireRole('ADMIN', 'CASHIER'),
  validate({ body: createORSchema }),
  cashierController.createOR
);

router.patch(
  '/:id/void',
  requireRole('ADMIN', 'CASHIER'),
  validate({ params: cashierIdParamSchema, body: voidORSchema }),
  cashierController.voidOR
);

router.put(
  '/fees',
  requireRole('ADMIN'),
  validate({ body: updateFeeConfigSchema }),
  cashierController.updateFeeConfig
);

export default router;
