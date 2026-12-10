import { TableSkeleton } from './TableSkeleton';

export function DataQualitySkeleton() {
  return (
    <div role="status" aria-label="Loading data quality">
      <TableSkeleton />
    </div>
  );
}
