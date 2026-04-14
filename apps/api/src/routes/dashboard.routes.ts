import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';
import { ensureTenant } from '../middleware/tenant.middleware';

const router = Router();

router.use(authenticate, ensureTenant);

router.get('/', dashboardController.getDashboardStats);
router.get('/activity', dashboardController.getRecentActivity);

export default router;
