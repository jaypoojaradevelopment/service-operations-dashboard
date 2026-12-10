import { Activity, AlertCircle, Wallet } from 'lucide-react';
import { Card } from './ui/card';
export function StatTile({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card>
      <div className="stat-top">
        <small>{label}</small>
        <span className="stat-icon">
          {label.includes('error') ? (
            <AlertCircle size={20} />
          ) : label.includes('Cost') ? (
            <Wallet size={20} />
          ) : (
            <Activity size={20} />
          )}
        </span>
      </div>
      <h2 className="stat-value">{value}</h2>
      <small className="stat-detail">{detail}</small>
    </Card>
  );
}
