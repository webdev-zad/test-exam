import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';

const router = Router();

// All admin routes require SUPER_ADMIN role
router.use(authenticate, requireRole('SUPER_ADMIN'));

router.get('/tenants', adminController.getTenants);
router.get('/tenants/:id', adminController.getTenant);
router.post('/tenants', adminController.createTenant);
router.put('/tenants/:id', adminController.updateTenant);
router.patch('/tenants/:id/suspend', adminController.suspendTenant);
router.patch('/tenants/:id/activate', adminController.activateTenant);
router.get('/stats', adminController.getPlatformStats);

export default router;
