import type { Filters } from '@ops/shared';
export const matches = (
  x: {
    service: string;
    region: string;
    date: string;
  },
  f: Filters,
) =>
  (!f.service || x.service.toLowerCase() === f.service.toLowerCase()) &&
  (!f.q || `${x.service} ${x.region}`.toLowerCase().includes(f.q.toLowerCase())) &&
  (!f.from || x.date >= f.from) &&
  (!f.to || x.date <= f.to);
