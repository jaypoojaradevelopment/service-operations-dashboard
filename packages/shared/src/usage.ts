import { z } from 'zod';
import { dateSchema } from './filters';
export const rawSchema = z
  .object({
    date: z.unknown(),
    service: z.unknown(),
    region: z.unknown(),
    requests: z.unknown(),
    errors: z.unknown(),
    p95_ms: z.unknown(),
    cost_usd: z.unknown(),
  })
  .strict();
export type Raw = z.infer<typeof rawSchema>;
const number = z.number().finite().nullable();
export const usageSchema = z.object({
  date: dateSchema,
  service: z.string(),
  region: z.string(),
  requests: number,
  errors: number,
  p95_ms: number,
  cost_usd: number,
});
export type Usage = z.infer<typeof usageSchema>;
