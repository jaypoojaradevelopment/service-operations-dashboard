import { summarySchema, issueSchema, type Filters } from '@ops/shared';
import { z } from 'zod';
export const queryKeys = {
  summary: (f: Filters) => ['summary', f],
  issues: (f: Filters) => ['issues', f],
};
async function get(path: string, f: Filters, signal: AbortSignal) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v) params.set(k, v);
  const res = await fetch(`/api/${path}?${params}`, { signal });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  const value: unknown = await res.json();
  return value;
}
export const getSummary = async (f: Filters, s: AbortSignal) =>
  summarySchema.parse(await get('summary', f, s));
export const getIssues = async (f: Filters, s: AbortSignal) =>
  z.array(issueSchema).parse(await get('data-issues', f, s));
