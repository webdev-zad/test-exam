import { Router } from 'express';
import * as documentController from '../controllers/document.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { ensureTenant } from '../middleware/tenant.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createDocumentRequestSchema,
  updateDocumentStatusSchema,
  releaseDocumentSchema,
  cancelDocumentSchema,
  documentQuerySchema,
  documentIdParamSchema,
} from '../validators/document.validators';

const router = Router();

router.use(authenticate, ensureTenant);

router.get(
  '/',
  validate({ query: documentQuerySchema }),
  documentController.getRequests
);

router.get('/stats', documentController.getDocumentStats);

router.get(
  '/:id',
  validate({ params: documentIdParamSchema }),
  documentController.getRequestById
);

router.get(
  '/:id/pdf',
  validate({ params: documentIdParamSchema }),
  documentController.generatePdf
);

router.post(
  '/',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY'),
  validate({ body: createDocumentRequestSchema }),
  documentController.createRequest
);

router.patch(
  '/:id/status',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY'),
  validate({ params: documentIdParamSchema, body: updateDocumentStatusSchema }),
  documentController.updateStatus
);

router.patch(
  '/:id/release',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY', 'CASHIER'),
  validate({ params: documentIdParamSchema, body: releaseDocumentSchema }),
  documentController.releaseDocument
);

router.patch(
  '/:id/cancel',
  requireRole('ADMIN', 'CAPTAIN', 'SECRETARY'),
  validate({ params: documentIdParamSchema, body: cancelDocumentSchema }),
  documentController.cancelRequest
);

export default router;
