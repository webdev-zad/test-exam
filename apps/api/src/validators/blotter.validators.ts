import { z } from 'zod';

export const createBlotterSchema = z.object({
  complainantId: z.string().uuid().optional(),
  complainantName: z.string().min(1, 'Complainant name is required'),
  respondentId: z.string().uuid().optional(),
  respondentName: z.string().min(1, 'Respondent name is required'),
  incidentType: z.enum([
    'PHYSICAL_INJURY',
    'ORAL_DEFAMATION',
    'THEFT',
    'TRESPASSING',
    'DISTURBANCE_OF_PEACE',
    'DOMESTIC_VIOLENCE',
    'PROPERTY_DAMAGE',
    'OTHER',
  ]),
  incidentDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid incident date',
  }),
  incidentLocation: z.string().min(1, 'Incident location is required'),
  narrative: z.string().min(1, 'Narrative is required'),
  witnesses: z.array(z.string()).optional(),
});

export const updateBlotterSchema = createBlotterSchema.partial();

export const updateBlotterStatusSchema = z.object({
  status: z.enum(['FILED', 'ONGOING', 'MEDIATED', 'SETTLED', 'ESCALATED']),
  resolution: z.string().optional(),
});

export const addHearingSchema = z.object({
  hearingDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid hearing date',
  }),
  notes: z.string().min(1, 'Hearing notes are required'),
  attendees: z.array(z.string()).min(1, 'At least one attendee is required'),
});

export const blotterQuerySchema = z.object({
  page: z.string().default('1').transform(Number),
  limit: z.string().default('20').transform(Number),
  search: z.string().optional(),
  status: z.enum(['FILED', 'ONGOING', 'MEDIATED', 'SETTLED', 'ESCALATED']).optional(),
  incidentType: z
    .enum([
      'PHYSICAL_INJURY',
      'ORAL_DEFAMATION',
      'THEFT',
      'TRESPASSING',
      'DISTURBANCE_OF_PEACE',
      'DOMESTIC_VIOLENCE',
      'PROPERTY_DAMAGE',
      'OTHER',
    ])
    .optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

export const blotterIdParamSchema = z.object({
  id: z.string().uuid('Invalid blotter record ID'),
});

export type CreateBlotterInput = z.infer<typeof createBlotterSchema>;
export type UpdateBlotterInput = z.infer<typeof updateBlotterSchema>;
export type UpdateBlotterStatusInput = z.infer<typeof updateBlotterStatusSchema>;
export type AddHearingInput = z.infer<typeof addHearingSchema>;
export type BlotterQueryInput = z.infer<typeof blotterQuerySchema>;
