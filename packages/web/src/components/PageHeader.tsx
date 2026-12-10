import { CalendarDays, Clock3 } from 'lucide-react';
import type { Summary } from '@ops/shared';
export function PageHeader({
  loc,
  coverage,
}: {
  loc: {
    pathname: string;
  };
  coverage: Summary['coverage'] | undefined;
}) {
  return (
    <header className="page-header">
      <div className="eyebrow">
        MONITORING / {loc.pathname === '/data-quality' ? 'DATA QUALITY' : 'OVERVIEW'}
      </div>
      <div className="header-line">
        <h1>{loc.pathname === '/data-quality' ? 'Data quality' : 'Operations overview'}</h1>
        <span className="historical">
          <Clock3 size={14} /> Historical dataset
        </span>
      </div>
      <p>
        <CalendarDays size={15} /> Historical data{' '}
        {coverage ? `${coverage.from} – ${coverage.to} · Latest observation ${coverage.to}` : ''}
      </p>
    </header>
  );
}
