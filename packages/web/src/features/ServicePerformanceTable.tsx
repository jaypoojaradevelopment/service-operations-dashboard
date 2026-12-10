import { Button } from '../components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import type { Summary } from '@ops/shared';
import { Card } from '../components/ui/card';
import { fmt, money } from '../lib/formatters';
import { useState } from 'react';
export function ServicePerformanceTable({
  data,
  select,
}: {
  data: Summary;
  select: (s: string) => void;
}) {
  const [sort, setSort] = useState<'rate' | 'latency' | 'cost'>('rate');
  return (
    <Card>
      <div className="table-heading">
        <div>
          <h3>Service performance</h3>
          <small>Seven-day comparison · {data.services.length} services</small>
        </div>
        <div className="filter-field">
          <label htmlFor="sort-services">Sort by</label>
          <Select
            value={sort}
            onValueChange={(v) => {
              if (v === 'rate' || v === 'latency' || v === 'cost') setSort(v);
            }}
          >
            <SelectTrigger id="sort-services">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rate">Error rate</SelectItem>
              <SelectItem value="latency">Latency</SelectItem>
              <SelectItem value="cost">Cost efficiency</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Status</th>
              <th>Error rate</th>
              <th>Median p95</th>
              <th>Cost / 1k</th>
              <th>Days</th>
            </tr>
          </thead>
          <tbody>
            {[...data.services]
              .sort((a, b) => (b.current[sort] ?? -1) - (a.current[sort] ?? -1))
              .map((s) => (
                <tr key={s.service}>
                  <td>
                    <Button className="service-link" onClick={() => select(s.service)}>
                      {s.service}
                    </Button>
                    <small>{s.region}</small>
                  </td>
                  <td>
                    <span className={`status ${s.worsening ? 'worsening' : 'neutral'}`}>
                      {s.worsening
                        ? 'Worsening'
                        : s.current.rate === null ||
                            s.previous.rate === null ||
                            s.current.latency === null ||
                            s.previous.latency === null
                          ? 'Insufficient data'
                          : 'No regression detected'}
                    </span>
                  </td>
                  <td>{fmt(s.current.rate, '%')}</td>
                  <td>{fmt(s.current.latency, ' ms', 0)}</td>
                  <td>{money(s.current.cost)}</td>
                  <td>
                    {s.current.days}/7
                    <small>
                      Error: {s.current.errorDays}/7 · p95: {s.current.latencyDays}/7
                    </small>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
