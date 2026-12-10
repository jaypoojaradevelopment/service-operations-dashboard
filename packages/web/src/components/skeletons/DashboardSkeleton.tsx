import { AlertSkeleton } from './AlertSkeleton';
import { KpiSkeleton } from './KpiSkeleton';
import { ChartSkeleton } from './ChartSkeleton';
import { TableSkeleton } from './TableSkeleton';

export function DashboardSkeleton() {
  return (
    <div className="loading-layout" role="status" aria-label="Loading dashboard">
      <AlertSkeleton />
      <KpiSkeleton />
      <ChartSkeleton />
      <TableSkeleton />
    </div>
  );
}
