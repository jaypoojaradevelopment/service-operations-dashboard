import type { Summary } from '@ops/shared';
import { EmptyState } from '../components/EmptyState';
import { OperationalAlerts } from './OperationalAlerts';
import { KpiTiles } from './KpiTiles';
import { TrendCharts } from './TrendCharts';
import { ServicePerformanceTable } from './ServicePerformanceTable';
export function Overview({ data, select }: { data: Summary; select: (s: string) => void }) {
  if (!data.matched) return <EmptyState />;
  return (
    <>
      <OperationalAlerts data={data} select={select} />
      <KpiTiles data={data} />
      <TrendCharts data={data} />
      <ServicePerformanceTable data={data} select={select} />
    </>
  );
}
