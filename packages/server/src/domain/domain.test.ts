import { describe, it, expect } from 'vitest';
import { clean } from './cleaning';
import { metrics, regresses, summary } from './metrics';
import { buildApp } from '../app';
import type { Usage } from '@ops/shared';
const row = (patch: Partial<Usage> = {}): Usage => ({
  date: '2026-10-01',
  service: 'search',
  region: 'test',
  requests: 100,
  errors: 1,
  p95_ms: 100,
  cost_usd: 2,
  ...patch,
});
describe('cleaning', () => {
  it('deduplicates exact rows', () => expect(clean([row(), row()]).rows).toHaveLength(1));
  it('retains missing latency', () =>
    expect(clean([row({ p95_ms: null })]).rows[0].p95_ms).toBeNull());
  it('nullifies negative cost', () =>
    expect(clean([row({ cost_usd: -1 })]).rows[0].cost_usd).toBeNull());
  it('quarantines ambiguous casing', () =>
    expect(clean([row(), row({ service: 'Search' })]).quarantine).toHaveLength(1));
  it('quarantines conflicting keys', () =>
    expect(clean([row(), row({ errors: 2 })]).rows).toHaveLength(0));
  it('sorts dates and reports gaps', () => {
    const d = clean([row({ date: '2026-10-03' }), row()]);
    expect(d.rows[0].date).toBe('2026-10-01');
    expect(d.issues.map((x) => x.kind)).toContain('missing');
  });
});
describe('metrics', () => {
  it('weights requests', () =>
    expect(metrics([row(), row({ requests: 900, errors: 90 })]).rate).toBeCloseTo(9.1));
  it('excludes missing latency', () =>
    expect(metrics([row(), row({ p95_ms: null })]).latency).toBe(100));
  it('pairs cost denominator', () =>
    expect(metrics([row(), row({ cost_usd: null })]).cost).toBe(20));
  it('returns null for zero denominator', () =>
    expect(metrics([row({ requests: 0, errors: 0 })]).rate).toBeNull());
  it('requires both thresholds', () => {
    expect(regresses(1, 1.5, 0.5, 0.25)).toBe(true);
    expect(regresses(0.1, 0.2, 0.5, 0.25)).toBe(false);
  });
  it('retains lookback and flags only degrading service', () => {
    const rows = Array.from({ length: 14 }, (_, i) =>
      ['search', 'auth'].map((service) =>
        row({
          service,
          date: `2026-10-${String(i + 1).padStart(2, '0')}`,
          errors: service === 'search' && i >= 7 ? 5 : 1,
        }),
      ),
    ).flat();
    expect(
      summary(clean(rows), { from: '2026-10-14' })
        .services.filter((s) => s.worsening)
        .map((s) => s.service),
    ).toEqual(['search']);
  });
});
describe('API', () => {
  it.each([
    ['service=SEARCH', 1],
    ['q=TEST', 1],
    ['from=2026-10-02', 0],
    ['to=2026-09-30', 0],
    ['service=unknown', 0],
  ])('filters %s', async (q, n) => {
    const app = buildApp([row()]);
    try {
      const res = await app.inject(`/api/usage?${q}`);

      expect(res.statusCode).toBe(200);

      expect(res.json()).toHaveLength(n);
    } finally {
      await app.close();
    }
  });
  it('rejects invalid dates', async () => {
    const app = buildApp([row()]);
    try {
      expect((await app.inject('/api/summary?from=2026-02-30')).statusCode).toBe(400);
    } finally {
      await app.close();
    }
  });
});
describe('review regressions', () => {
  it('quarantines casing collision across regions', () => {
    const d = clean([row(), row({ service: 'Search', region: 'other' })]);
    expect(d.rows).toHaveLength(1);
    expect(d.quarantine).toHaveLength(1);
  });

  it('does not expose a pooled p95 as a portfolio KPI', () => {
    const d = summary(clean([row(), row({ service: 'auth', p95_ms: 900 })]), {});
    expect(d.current.latency).toBeNull();
  });

  it('reports metric-specific coverage', () => {
    const m = metrics([row({ p95_ms: null }), row({ date: '2026-10-02', errors: null })]);
    expect(m.errorDays).toBe(1);
    expect(m.latencyDays).toBe(1);
    expect(m.days).toBe(2);
  });

  it('does not count requests with invalid errors in the denominator', () =>
    expect(metrics([row(), row({ requests: 900, errors: null })]).rate).toBe(1));
});
