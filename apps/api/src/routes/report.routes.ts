import { Router } from 'express';
import * as reportController from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { ensureTenant } from '../middleware/tenant.middleware';

const router = Router();

router.use(authenticate, ensureTenant);
router.use(requireRole('ADMIN', 'CAPTAIN', 'SECRETARY'));

router.get('/population', reportController.populationReport);
router.get('/documents', reportController.documentReport);
router.get('/blotter', reportController.blotterReport);
router.get('/collection', reportController.collectionReport);
router.get('/annual', reportController.annualReport);

export default router;
