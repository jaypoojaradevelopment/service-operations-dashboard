import { SearchX } from 'lucide-react';
import { Card } from './ui/card';
export function EmptyState() {
  return (
    <Card>
      <div className="empty-state">
        <SearchX size={32} />
        <h3>No matching observations</h3>
        <p>Change or reset filters to see more results.</p>
      </div>
    </Card>
  );
}
