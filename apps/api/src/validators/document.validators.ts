import { z } from 'zod';

export const createDocumentRequestSchema = z.object({
  residentId: z.string().uuid('Invalid resident ID'),
  documentType: z.enum([
    'CLEARANCE',
    'RESIDENCY',
    'INDIGENCY',
    'GOOD_MORAL',
    'BUSINESS_PERMIT_ENDORSEMENT',
    'COHABITATION',
    'GUARDIANSHIP',
  ]),
  purpose: z.string().min(1, 'Purpose is required'),
  remarks: z.string().optional(),
});

export const updateDocumentStatusSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'READY', 'RELEASED', 'CANCELLED']),
});

export const releaseDocumentSchema = z.object({
  orNumber: z.string().min(1, 'OR number is required'),
  amountPaid: z.number().positive('Amount must be positive'),
  paymentMethod: z.enum(['CASH', 'GCASH', 'MAYA']),
});

export const cancelDocumentSchema = z.object({
  reason: z.string().min(1, 'Cancellation reason is required'),
});

export const documentQuerySchema = z.object({
  page: z.string().default('1').transform(Number),
  limit: z.string().default('20').transform(Number),
  search: z.string().optional(),
  status: z
    .enum(['PENDING', 'PROCESSING', 'READY', 'RELEASED', 'CANCELLED'])
    .optional(),
  documentType: z
    .enum([
      'CLEARANCE',
      'RESIDENCY',
      'INDIGENCY',
      'GOOD_MORAL',
      'BUSINESS_PERMIT_ENDORSEMENT',
      'COHABITATION',
      'GUARDIANSHIP',
    ])
    .optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

export const documentIdParamSchema = z.object({
  id: z.string().uuid('Invalid document request ID'),
});

export type CreateDocumentRequestInput = z.infer<typeof createDocumentRequestSchema>;
export type UpdateDocumentStatusInput = z.infer<typeof updateDocumentStatusSchema>;
export type ReleaseDocumentInput = z.infer<typeof releaseDocumentSchema>;
export type CancelDocumentInput = z.infer<typeof cancelDocumentSchema>;
export type DocumentQueryInput = z.infer<typeof documentQuerySchema>;
