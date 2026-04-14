import { z } from 'zod';

export const createORSchema = z.object({
  payerId: z.string().uuid().optional(),
  payerName: z.string().min(1, 'Payer name is required'),
  purpose: z.string().min(1, 'Purpose is required'),
  amount: z.number().positive('Amount must be positive'),
  paymentMethod: z.enum(['CASH', 'GCASH', 'MAYA']),
});

export const voidORSchema = z.object({
  reason: z.string().min(1, 'Void reason is required'),
});

export const updateFeeConfigSchema = z.object({
  documentType: z.enum([
    'CLEARANCE',
    'RESIDENCY',
    'INDIGENCY',
    'GOOD_MORAL',
    'BUSINESS_PERMIT_ENDORSEMENT',
    'COHABITATION',
    'GUARDIANSHIP',
  ]),
  amount: z.number().min(0, 'Amount must be non-negative'),
});

export const cashierQuerySchema = z.object({
  page: z.string().default('1').transform(Number),
  limit: z.string().default('20').transform(Number),
  search: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  paymentMethod: z.enum(['CASH', 'GCASH', 'MAYA']).optional(),
  includeVoided: z.string().default('false').transform((val) => val === 'true'),
});

export const cashierIdParamSchema = z.object({
  id: z.string().uuid('Invalid receipt ID'),
});

export const dailyCollectionQuerySchema = z.object({
  date: z.string().optional(),
});

export const collectionReportQuerySchema = z.object({
  dateFrom: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid start date',
  }),
  dateTo: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid end date',
  }),
});

export type CreateORInput = z.infer<typeof createORSchema>;
export type VoidORInput = z.infer<typeof voidORSchema>;
export type UpdateFeeConfigInput = z.infer<typeof updateFeeConfigSchema>;
export type CashierQueryInput = z.infer<typeof cashierQuerySchema>;
