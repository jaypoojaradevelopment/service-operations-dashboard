import { Button } from './ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Card } from './ui/card';
export function ErrorState({ retry }: { retry: () => void }) {
  return (
    <Card>
      <div className="empty-state">
        <AlertCircle size={30} />
        <h3>Unable to load data</h3>
        <p>Try refreshing the request.</p>
        <Button onClick={retry}>
          <RefreshCw size={15} /> Retry
        </Button>
      </div>
    </Card>
  );
}
