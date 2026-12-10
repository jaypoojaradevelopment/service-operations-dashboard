import { dateSchema, type Raw, type Usage, type DataIssue } from '@ops/shared';
import { shift } from './dates';
export { shift } from './dates';
export function clean(raw: Raw[]) {
  const issues: DataIssue[] = [];

  const rows: Usage[] = [];

  const seen = new Set<string>();

  const quarantine: Raw[] = [];

  const add = (x: Raw, kind: string, action: string, detail: string) =>
    issues.push({
      kind,
      action,
      detail,
      date: String(x.date),
      service: String(x.service),
      region: String(x.region),
    });

  const canonical = new Set(
    raw
      .filter((x) => typeof x.service === 'string' && x.service === x.service.toLowerCase())
      .map((x) => String(x.service)),
  );

  let last = '';

  for (const x of raw) {
    const key = JSON.stringify([
      x.date,
      x.service,
      x.region,
      x.requests,
      x.errors,
      x.p95_ms,
      x.cost_usd,
    ]);

    if (seen.has(key)) {
      add(x, 'duplicate', 'deduplicated', 'Exact raw duplicate');

      continue;
    }

    seen.add(key);

    if (
      !dateSchema.safeParse(x.date).success ||
      typeof x.service !== 'string' ||
      !x.service.trim() ||
      typeof x.region !== 'string' ||
      !x.region.trim()
    ) {
      quarantine.push(x);

      add(x, 'identity', 'quarantined', 'Invalid date or identity');

      continue;
    }

    const date = String(x.date);

    if (date < last) add(x, 'ordering', 'reordered', 'Date precedes previous maximum');

    last = date > last ? date : last;

    let service = x.service;

    const lower = service.toLowerCase();

    if (service !== lower) {
      const collision = raw.some((y) => y.date === x.date && y.service === lower);

      if (collision || !canonical.has(lower)) {
        quarantine.push(x);

        add(
          x,
          'identity',
          'quarantined',
          'Ambiguous label; canonical collision or unknown identity',
        );

        continue;
      }

      add(x, 'casing', 'normalized', `${service} → ${lower}`);

      service = lower;
    }

    const numeric = (field: 'requests' | 'errors' | 'p95_ms' | 'cost_usd', integer = false) => {
      const v = x[field];
      if (
        typeof v === 'number' &&
        Number.isFinite(v) &&
        v >= 0 &&
        (!integer || Number.isInteger(v))
      )
        return v;
      add(x, field, 'nullified', `Invalid or missing ${field}: ${String(v)}`);
      return null;
    };

    const requests = numeric('requests', true);

    let errors = numeric('errors', true);

    if (requests !== null && errors !== null && errors > requests) {
      add(x, 'errors', 'nullified', 'Errors exceed requests');

      errors = null;
    }

    rows.push({
      date,
      service,
      region: x.region,
      requests,
      errors,
      p95_ms: numeric('p95_ms'),
      cost_usd: numeric('cost_usd'),
    });
  }

  const counts = new Map<string, number>();

  const key = (x: Usage) => JSON.stringify([x.date, x.service, x.region]);

  for (const x of rows) counts.set(key(x), (counts.get(key(x)) ?? 0) + 1);

  const accepted = rows
    .filter((x) => {
      if ((counts.get(key(x)) ?? 0) > 1) {
        quarantine.push(x);

        add(x, 'conflict', 'quarantined', 'Conflicting observation key');

        return false;
      }
      return true;
    })
    .sort((a, b) => key(a).localeCompare(key(b)));

  const dates = raw
    .map((x) => dateSchema.safeParse(x.date))
    .flatMap((x) => (x.success ? [x.data] : []))
    .sort();

  const from = dates[0],
    to = dates.at(-1);

  if (!from || !to) throw new Error('No valid dataset dates');

  const identities = new Map(accepted.map((x) => [JSON.stringify([x.service, x.region]), x]));

  const observed = new Set(accepted.map(key));

  for (let date = from; date <= to; date = shift(date, 1))
    for (const x of identities.values())
      if (!observed.has(key({ ...x, date })))
        add(
          { ...x, date },
          'missing',
          'reported',
          'No accepted observation for service and region',
        );

  return {
    rows: accepted,
    issues,
    quarantine,
    coverage: { from, to, raw: raw.length, accepted: accepted.length, issues: issues.length },
  };
}
