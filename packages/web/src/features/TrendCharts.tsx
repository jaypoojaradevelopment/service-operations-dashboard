import type { Summary } from '@ops/shared';
import { Card } from '../components/ui/card';
import { ErrorBoundary } from '../components/ErrorBoundary';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
export function TrendCharts({ data }: { data: Summary }) {
  return (
    <div className="charts">
      {(['rate', 'latency'] as const).map((key) => (
        <ErrorBoundary key={key}>
          <Card>
            <h3>
              {key === 'rate'
                ? 'Daily weighted error rate'
                : `Daily median of reported p95 · ${data.latencyService ?? 'Unavailable'}`}
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={data.daily} margin={{ top: 12, right: 12, bottom: 4, left: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) => String(v).slice(5)}
                  tick={{ fontSize: 11, fill: 'var(--muted)' }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--muted)' }}
                  tickLine={false}
                  axisLine={false}
                  unit={key === 'rate' ? '%' : ' ms'}
                  width={65}
                />
                {data.daily
                  .filter((d) => d[key] === null)
                  .map((d) => (
                    <ReferenceLine
                      key={d.date}
                      x={d.date}
                      stroke="#D97706"
                      strokeOpacity={0.12}
                      strokeWidth={18}
                      ifOverflow="hidden"
                    />
                  ))}
                <Tooltip
                  filterNull={false}
                  formatter={(value) =>
                    value == null
                      ? ['No data available', key === 'rate' ? 'Error rate' : 'Median daily p95']
                      : [
                          `${value}${key === 'rate' ? '%' : ' ms'}`,
                          key === 'rate' ? 'Error rate' : 'Median daily p95',
                        ]
                  }
                  contentStyle={{
                    background: 'var(--card)',
                    borderColor: 'var(--border)',
                    borderRadius: 10,
                    color: 'var(--foreground)',
                  }}
                />
                <Area
                  type="linear"
                  dataKey={key}
                  stroke={key === 'rate' ? 'var(--primary)' : 'var(--chart-2)'}
                  strokeWidth={2.5}
                  fill={key === 'rate' ? 'var(--primary)' : 'var(--chart-2)'}
                  fillOpacity={0.09}
                  connectNulls={false}
                />
              </AreaChart>
            </ResponsiveContainer>
            {data.daily.some((d) => d[key] === null) && (
              <small className="chart-note">
                <span className="missing-swatch" aria-hidden="true" /> Missing data:{' '}
                {data.daily
                  .filter((d) => d[key] === null)
                  .map((d) => d.date)
                  .join(', ')}
                . Gaps indicate unavailable observations, not zero values.
              </small>
            )}
          </Card>
        </ErrorBoundary>
      ))}
    </div>
  );
}
