import { Button } from './ui/button';
import { Link } from 'react-router-dom';
import { Activity, LayoutDashboard, Database } from 'lucide-react';
import type { Filters, Summary } from '@ops/shared';
export function Sidebar({
  loc,
  f,
  services,
  update,
}: {
  loc: {
    pathname: string;
    search: string;
  };
  f: Filters;
  services: Summary['services'];
  update: (patch: Filters) => void;
}) {
  return (
    <aside>
      <div className="brand">
        <span className="brand-icon">
          <Activity size={23} />
        </span>
        <div>
          <strong>ServiceOps</strong>
          <small>Operations intelligence</small>
        </div>
      </div>
      <nav>
        <small className="nav-label">WORKSPACE</small>
        <Link className={loc.pathname === '/' ? 'active' : ''} to={'/' + loc.search}>
          <LayoutDashboard size={18} /> Overview
        </Link>
        <Link
          className={loc.pathname === '/data-quality' ? 'active' : ''}
          to={'/data-quality' + loc.search}
        >
          <Database size={18} /> Data quality
        </Link>
      </nav>
      <h4>Services · latest 7 days</h4>
      {services.map((s) => (
        <Button
          className={`service ${f.service === s.service ? 'selected' : ''}`}
          key={s.service}
          onClick={() => update({ service: s.service })}
        >
          <span className={s.worsening ? 'danger' : ''}>● {s.service}</span>
          <span>{s.current.rate === null ? '—' : `${s.current.rate.toFixed(2)}%`}</span>
        </Button>
      ))}
    </aside>
  );
}
