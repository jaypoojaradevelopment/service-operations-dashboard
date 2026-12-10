import type { Summary } from '@ops/shared';
import { fmt, money } from '../lib/formatters';
import { StatTile } from '../components/StatTile';
export function KpiTiles({ data }: { data: Summary }) {
  const focused = data.services.find((s) => s.service === data.latencyService);
  return (
    <>
      <p className="comparison">
        Seven-day KPI comparison: {data.window.from} – {data.window.to} vs{' '}
        {data.window.previousFrom} – {data.window.previousTo}
      </p>
      <div className="tiles">
        <StatTile
          label="Weighted error rate"
          value={fmt(data.current.rate, '%')}
          detail={`Previous: ${fmt(data.previous.rate, '%')}`}
        />
        <StatTile
          label={data.services.length === 1 ? 'Median daily p95' : 'Largest median p95 increase'}
          value={
            data.services.length === 1
              ? fmt(data.current.latency, ' ms', 0)
              : fmt(data.largestJump, ' ms', 0)
          }
          detail={
            focused
              ? `${focused.service}: ${fmt(focused.previous.latency, ' ms', 0)} → ${fmt(focused.current.latency, ' ms', 0)}`
              : 'No comparable latency'
          }
        />
        <StatTile
          label="Cost per 1k requests"
          value={money(data.current.cost)}
          detail={`Known spend ${money(data.current.spend)} · ${data.current.costRows}/${data.current.rows} cost records`}
        />
      </div>
    </>
  );
}
