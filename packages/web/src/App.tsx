import { useEffect, useState } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from './components/Sidebar';
import { PageHeader } from './components/PageHeader';
import { FilterPanel } from './components/FilterPanel';
import { filtersSchema, type Filters } from '@ops/shared';
import { getSummary, getIssues, queryKeys } from './lib/api';
import { Card } from './components/ui/card';
import { ErrorState } from './components/ErrorState';
import { DashboardSkeleton } from './components/skeletons/DashboardSkeleton';
import { DataQualitySkeleton } from './components/skeletons/DataQualitySkeleton';
import { Overview } from './features/Overview';
export function App() {
  const [params, setParams] = useSearchParams();
  const loc = useLocation();
  const parsed = filtersSchema.safeParse(Object.fromEntries(params));
  const f: Filters = parsed.success ? parsed.data : {};
  const [search, setSearch] = useState(f.q ?? '');
  const update = (patch: Filters) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next);
  };
  useEffect(() => {
    setSearch(params.get('q') ?? '');
  }, [params]);
  useEffect(() => {
    if (search === (params.get('q') ?? '')) return;
    const timer = setTimeout(() => {
      setParams(
        (old) => {
          const next = new URLSearchParams(old);
          if (search) next.set('q', search);
          else next.delete('q');
          return next;
        },
        { replace: true },
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [search, params, setParams]);
  const global = useQuery({
    queryKey: queryKeys.summary({}),
    queryFn: ({ signal }) => getSummary({}, signal),
  });
  const query = useQuery({
    queryKey: queryKeys.summary(f),
    queryFn: ({ signal }) => getSummary(f, signal),
  });
  const issues = useQuery({
    queryKey: queryKeys.issues(f),
    queryFn: ({ signal }) => getIssues(f, signal),
    enabled: loc.pathname === '/data-quality',
  });
  const coverage = global.data?.coverage;
  const preset = (n: number) => {
    if (!coverage) return;
    const d = new Date(coverage.to + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - n + 1);
    update({ from: d.toISOString().slice(0, 10), to: coverage.to });
  };
  return (
    <div className="shell">
      <Sidebar loc={loc} f={f} services={global.data?.services ?? []} update={update} />
      <main>
        <PageHeader loc={loc} coverage={coverage} />
        <FilterPanel
          f={f}
          coverage={coverage}
          services={global.data?.services ?? []}
          update={update}
          preset={preset}
          search={search}
          setSearch={setSearch}
          reset={() => {
            setSearch('');
            setParams({});
          }}
        />
        {!parsed.success ? (
          <p role="alert">Invalid filters. Reset or correct the date range.</p>
        ) : loc.pathname === '/' ? (
          <>
            {query.isFetching && !query.isPending && <p role="status">Updating results…</p>}
            {query.isPending ? (
              <DashboardSkeleton />
            ) : query.isError ? (
              <ErrorState retry={() => void query.refetch()} />
            ) : (
              <Overview data={query.data} select={(service) => update({ service })} />
            )}
          </>
        ) : loc.pathname === '/data-quality' ? (
          <>
            {issues.isFetching && !issues.isPending && <p role="status">Updating results…</p>}
            {issues.isPending ? (
              <DataQualitySkeleton />
            ) : issues.isError ? (
              <ErrorState retry={() => void issues.refetch()} />
            ) : (
              <Card>
                <h3>
                  {coverage?.accepted} accepted / {coverage?.raw} raw records (global)
                </h3>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Service</th>
                        <th>Kind</th>
                        <th>Action</th>
                        <th>Detail</th>
                      </tr>
                    </thead>
                    <tbody>
                      {issues.data.map((i, n) => (
                        <tr key={n}>
                          <td>{i.date}</td>
                          <td>{i.service}</td>
                          <td>{i.kind}</td>
                          <td>{i.action}</td>
                          <td>{i.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </>
        ) : (
          <Card>
            404 — Page not found. <Link to="/">Return to overview</Link>
          </Card>
        )}
      </main>
    </div>
  );
}
