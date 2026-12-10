import { Search, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import type { Filters, Summary } from '@ops/shared';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const ALL = '__all_services__';

export function FilterPanel({
  f,
  coverage,
  services,
  update,
  preset,
  search,
  setSearch,
  reset,
}: {
  f: Filters;
  coverage: Summary['coverage'] | undefined;
  services: Summary['services'];
  update: (patch: Filters) => void;
  preset: (n: number) => void;
  search: string;
  setSearch: (s: string) => void;
  reset: () => void;
}) {
  const selected = f.service ?? ALL;
  const unknown = f.service && !services.some((s) => s.service === f.service);
  return (
    <section className="filter-panel">
      <div className="filter-heading">
        <strong>
          <SlidersHorizontal size={16} /> Filters
        </strong>
        <Button variant="ghost" className="reset" onClick={reset}>
          <RotateCcw size={14} /> Reset filters
        </Button>
      </div>
      <div className="filters">
        <div className="filter-field">
          <label htmlFor="service-filter">Service</label>
          <Select
            value={selected}
            onValueChange={(value) => update({ service: value === ALL ? '' : value })}
          >
            <SelectTrigger id="service-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All services</SelectItem>
              {unknown && <SelectItem value={selected}>{selected}</SelectItem>}
              {services.map((s) => (
                <SelectItem key={s.service} value={s.service}>
                  {s.service}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="filter-field">
          <label htmlFor="from-date">From</label>
          <Input
            id="from-date"
            type="date"
            value={f.from ?? coverage?.from ?? ''}
            onChange={(e) => update({ from: e.target.value })}
          />
        </div>
        <div className="filter-field">
          <label htmlFor="to-date">To</label>
          <Input
            id="to-date"
            type="date"
            value={f.to ?? coverage?.to ?? ''}
            onChange={(e) => update({ to: e.target.value })}
          />
        </div>
        <div className="preset-group">
          <span>Quick range</span>
          <div>
            {[7, 14, 30].map((n) => (
              <Button key={n} onClick={() => preset(n)} disabled={!coverage}>
                {n}d
              </Button>
            ))}
          </div>
        </div>
        <div className="search-field filter-field">
          <label htmlFor="service-search">Search</label>
          <div className="search-input">
            <Search size={16} aria-hidden="true" />
            <Input
              id="service-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Service or region"
            />
            {search && (
              <Button
                variant="ghost"
                className="clear-search"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <X size={16} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
