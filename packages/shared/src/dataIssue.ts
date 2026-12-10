import { z } from 'zod';
export const issueSchema = z.object({
  kind: z.string(),
  date: z.string(),
  service: z.string(),
  region: z.string(),
  action: z.string(),
  detail: z.string(),
});
export type DataIssue = z.infer<typeof issueSchema>;
