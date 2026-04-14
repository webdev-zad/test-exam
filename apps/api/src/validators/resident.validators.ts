import { z } from 'zod';

export const createResidentSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  middleName: z.string().optional(),
  suffix: z.string().optional(),
  birthDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid birth date',
  }),
  birthPlace: z.string().min(1, 'Birth place is required'),
  gender: z.enum(['MALE', 'FEMALE']),
  civilStatus: z.enum(['SINGLE', 'MARRIED', 'WIDOWED', 'SEPARATED', 'DIVORCED']),
  citizenship: z.string().min(1, 'Citizenship is required'),
  religion: z.string().optional(),
  occupation: z.string().optional(),
  educationalAttainment: z.string().optional(),
  voterStatus: z.enum(['REGISTERED', 'NOT_REGISTERED']).default('NOT_REGISTERED'),
  contactNumber: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  photoUrl: z.string().optional(),
  householdId: z.string().uuid().optional(),
});

export const updateResidentSchema = createResidentSchema.partial();

export const residentQuerySchema = z.object({
  page: z.string().default('1').transform(Number),
  limit: z.string().default('20').transform(Number),
  search: z.string().optional(),
  purok: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE']).optional(),
  civilStatus: z.enum(['SINGLE', 'MARRIED', 'WIDOWED', 'SEPARATED', 'DIVORCED']).optional(),
  voterStatus: z.enum(['REGISTERED', 'NOT_REGISTERED']).optional(),
  isArchived: z.string().default('false').transform((val) => val === 'true'),
});

export const residentIdParamSchema = z.object({
  id: z.string().uuid('Invalid resident ID'),
});

export type CreateResidentInput = z.infer<typeof createResidentSchema>;
export type UpdateResidentInput = z.infer<typeof updateResidentSchema>;
export type ResidentQueryInput = z.infer<typeof residentQuerySchema>;
