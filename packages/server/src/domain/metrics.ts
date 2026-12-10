import type { Filters, Usage, Summary } from '@ops/shared';
import type { clean } from './cleaning';
import { shift } from './dates';
import { thresholds as t } from '../config/thresholds';
import { matches } from './filtering';
export { matches } from './filtering';
export function metrics(rows: Usage[]) {
  const pairs = rows.filter((x) => x.requests !== null && x.errors !== null);
  const costs = rows.filter((x) => x.cost_usd !== null && x.requests !== null);
  const sum = (r: Usage[], k: 'requests' | 'errors' | 'cost_usd') =>
    r.reduce((a, x) => a + (x[k] ?? 0), 0);
  const req = sum(pairs, 'requests'),
    cr = sum(costs, 'requests');
  const p = rows.flatMap((x) => (x.p95_ms === null ? [] : [x.p95_ms])).sort((a, b) => a - b);
  const mid = Math.floor(p.length / 2);
  return {
    rate: req ? (100 * sum(pairs, 'errors')) / req : null,
    latency: p.length ? (p[mid] + p[Math.floor((p.length - 1) / 2)]) / 2 : null,
    cost: cr ? (1000 * sum(costs, 'cost_usd')) / cr : null,
    spend: rows.some((x) => x.cost_usd !== null) ? sum(rows, 'cost_usd') : null,
    errorDays: new Set(pairs.filter((x) => (x.requests ?? 0) > 0).map((x) => x.date)).size,
    latencyDays: new Set(rows.filter((x) => x.p95_ms !== null).map((x) => x.date)).size,
    days: new Set(rows.map((x) => x.date)).size,
    costRows: rows.filter((x) => x.cost_usd !== null).length,
    rows: rows.length,
  };
}
export const regresses = (a: number | null, b: number | null, relative: number, absolute: number) =>
  a !== null && b !== null && b - a >= absolute && (a === 0 || b - a >= a * relative);
export function summary(
  data: ReturnType<typeof clean>,
  f: Filters,
  clock = data.coverage.to,
): Summary {
  const to = f.to ?? clock,
    from = shift(to, 1 - t.window),
    previousTo = shift(from, -1),
    previousFrom = shift(previousTo, 1 - t.window);

  const base = data.rows.filter((x) => matches(x, { service: f.service, q: f.q }));

  const visible = base.filter((x) => matches(x, f));

  const current = base.filter((x) => x.date >= from && x.date <= to),
    previous = base.filter((x) => x.date >= previousFrom && x.date <= previousTo);

  const series = (r: Usage[], lo: string, hi: string) => {
    const out = [];
    for (let date = lo; date <= hi; date = shift(date, 1)) {
      const m = metrics(r.filter((x) => x.date === date));

      out.push({ date, rate: m.rate, latency: m.latency });
    }
    return out;
  };

  const lo = f.from ?? data.coverage.from,
    hi = f.to ?? data.coverage.to;

  const safeLo = lo < data.coverage.from ? data.coverage.from : lo,
    safeHi = hi > data.coverage.to ? data.coverage.to : hi;

  const services = [...new Set(base.map((x) => x.service))]
    .map((service) => {
      const a = metrics(previous.filter((x) => x.service === service)),
        b = metrics(current.filter((x) => x.service === service));
      const reasons = [];
      if (regresses(a.rate, b.rate, t.errorRelative, t.errorAbsolute))
        reasons.push('Error rate regression');
      if (regresses(a.latency, b.latency, t.latencyRelative, t.latencyAbsolute))
        reasons.push('Latency regression');
      return {
        service,
        region: [...new Set(base.filter((x) => x.service === service).map((x) => x.region))].join(
          ', ',
        ),
        current: b,
        previous: a,
        worsening: reasons.length > 0,
        reasons,
        trend: series(
          visible.filter((x) => x.service === service),
          safeLo,
          safeHi,
        ),
      };
    })
    .sort(
      (a, b) =>
        Number(b.worsening) - Number(a.worsening) ||
        (b.current.rate ?? -1) - (a.current.rate ?? -1),
    );

  const jumps = services
    .filter((s) => s.current.latency !== null && s.previous.latency !== null)
    .map((s) => ({
      service: s.service,
      jump: (s.current.latency ?? 0) - (s.previous.latency ?? 0),
    }))
    .sort((a, b) => b.jump - a.jump);

  const focus =
    services.length === 1 ? services[0].service : (jumps.find((x) => x.jump > 0)?.service ?? null);

  const daily = series(visible, safeLo, safeHi).map((x) => ({
    ...x,
    latency: metrics(visible.filter((y) => y.date === x.date && y.service === focus)).latency,
  }));

  return {
    coverage: data.coverage,
    window: { from, to, previousFrom, previousTo },
    current: {
      ...metrics(current),
      latency: services.length === 1 ? services[0].current.latency : null,
    },
    previous: {
      ...metrics(previous),
      latency: services.length === 1 ? services[0].previous.latency : null,
    },
    services,
    daily,
    latencyService: focus,
    largestJump: jumps[0] && jumps[0].jump > 0 ? jumps[0].jump : null,
    matched: visible.length,
  };
}
