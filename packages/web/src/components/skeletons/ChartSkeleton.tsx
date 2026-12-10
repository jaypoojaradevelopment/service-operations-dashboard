import { Card } from '../ui/card';
import { Skeleton } from '../ui/skeleton';

export function ChartSkeleton() {
  return (
    <div className="charts">
      {[1, 2].map((i) => (
        <Card key={i}>
          <Skeleton className="mb-5 h-4 w-2/3" />
          <Skeleton className="h-[220px] w-full" />
          <Skeleton className="mt-3 h-3 w-1/2" />
        </Card>
      ))}
    </div>
  );
}
