import { z } from 'zod';
import { dateSchema } from './filters';
const number = z.number().finite().nullable();
export const metricSchema = z.object({
  rate: number,
  latency: number,
  cost: number,
  spend: number,
  errorDays: z.number(),
  latencyDays: z.number(),
  days: z.number(),
  costRows: z.number(),
  rows: z.number(),
});
export const serviceSchema = z.object({
  service: z.string(),
  region: z.string(),
  current: metricSchema,
  previous: metricSchema,
  worsening: z.boolean(),
  reasons: z.array(z.string()),
  trend: z.array(z.object({ date: dateSchema, rate: number, latency: number })),
});
export const summarySchema = z.object({
  coverage: z.object({
    from: dateSchema,
    to: dateSchema,
    raw: z.number(),
    accepted: z.number(),
    issues: z.number(),
  }),
  window: z.object({
    from: dateSchema,
    to: dateSchema,
    previousFrom: dateSchema,
    previousTo: dateSchema,
  }),
  current: metricSchema,
  previous: metricSchema,
  services: z.array(serviceSchema),
  daily: z.array(z.object({ date: dateSchema, rate: number, latency: number })),
  latencyService: z.string().nullable(),
  largestJump: number,
  matched: z.number(),
});
export type Summary = z.infer<typeof summarySchema>;
