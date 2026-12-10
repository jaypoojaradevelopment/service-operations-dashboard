import { Card } from '../ui/card';
import { Skeleton } from '../ui/skeleton';

export function KpiSkeleton() {
  return (
    <div className="tiles">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <div className="stat-top">
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-10 w-10" />
          </div>
          <Skeleton className="mt-3 h-9 w-2/3" />
          <Skeleton className="mt-3 h-3 w-full" />
          <Skeleton className="mt-2 h-3 w-2/3" />
        </Card>
      ))}
    </div>
  );
}
