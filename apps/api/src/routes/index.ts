import { Router } from 'express';
import authRoutes from './auth.routes';
import residentRoutes from './resident.routes';
import documentRoutes from './document.routes';
import blotterRoutes from './blotter.routes';
import cashierRoutes from './cashier.routes';
import officialRoutes from './official.routes';
import dashboardRoutes from './dashboard.routes';
import reportRoutes from './report.routes';
import adminRoutes from './admin.routes';
import settingsRoutes from './settings.routes';
import auditRoutes from './audit.routes';
import healthRoutes from './health.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/residents', residentRoutes);
router.use('/documents', documentRoutes);
router.use('/blotter', blotterRoutes);
router.use('/cashier', cashierRoutes);
router.use('/officials', officialRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRoutes);
router.use('/settings', settingsRoutes);
router.use('/audit', auditRoutes);
router.use('/health', healthRoutes);

export default router;
