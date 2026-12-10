import { z } from 'zod';
export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => {
    const d = new Date(v + 'T00:00:00Z');
    return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === v;
  }, 'Invalid calendar date');
export const filtersSchema = z
  .object({
    service: z.string().trim().min(1).optional(),
    from: dateSchema.optional(),
    to: dateSchema.optional(),
    q: z.string().trim().optional(),
  })
  .strict()
  .refine((v) => !v.from || !v.to || v.from <= v.to, 'Start date must not exceed end date');
export type Filters = z.infer<typeof filtersSchema>;
