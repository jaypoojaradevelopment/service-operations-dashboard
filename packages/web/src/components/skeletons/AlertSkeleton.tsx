import { Card } from '../ui/card';
import { Skeleton } from '../ui/skeleton';

export function AlertSkeleton() {
  return (
    <Card>
      <Skeleton className="mb-4 h-4 w-1/4" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="mt-3 h-3 w-1/2" />
    </Card>
  );
}
