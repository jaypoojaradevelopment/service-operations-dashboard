import { Card } from '../ui/card';
import { Skeleton } from '../ui/skeleton';

export function TableSkeleton() {
  return (
    <Card>
      <Skeleton className="mb-5 h-4 w-1/3" />
      {Array.from({ length: 8 }, (_, i) => (
        <div className="skeleton-row" key={i}>
          {[1, 2, 3, 4, 5].map((j) => (
            <Skeleton key={j} className="h-3 flex-1" />
          ))}
        </div>
      ))}
    </Card>
  );
}
