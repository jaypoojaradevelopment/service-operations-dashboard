import { Button } from '../components/ui/button';
import type { Summary } from '@ops/shared';
import { Card } from '../components/ui/card';
import { fmt } from '../lib/formatters';
import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
export function OperationalAlerts({
  data,
  select,
}: {
  data: Summary;
  select: (s: string) => void;
}) {
  const alerts = data.services.filter((s) => s.worsening);
  return (
    <Card>
      <h3 className="section-heading">
        <AlertTriangle size={19} /> Operational alerts{' '}
        <span className="count">{alerts.length}</span>
      </h3>
      {alerts.length ? (
        alerts.map((s) => (
          <div className="alert" key={s.service}>
            <div className="alert-title">
              <strong>{s.service}</strong>
              <span className="status worsening">Worsening</span>
            </div>
            <p>{s.reasons.join(' and ')}</p>
            <p>
              Error rate {fmt(s.previous.rate, '%')} → {fmt(s.current.rate, '%')} · Median daily p95{' '}
              {fmt(s.previous.latency, ' ms', 0)} → {fmt(s.current.latency, ' ms', 0)}
            </p>
            <Button onClick={() => select(s.service)}>
              Investigate service <ArrowRight size={15} />
            </Button>
          </div>
        ))
      ) : (
        <p className="quiet-status">
          <CheckCircle2 size={18} /> No significant performance regressions detected in the selected
          scope.
        </p>
      )}
      <small>Based on a seven-day performance comparison, not SLA compliance.</small>
    </Card>
  );
}
