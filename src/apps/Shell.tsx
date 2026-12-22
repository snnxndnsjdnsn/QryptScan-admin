import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth, tierLabel } from '../auth/session';
import { api, maskKey } from '../api/client';
import { ErrorBoundary } from '../components/ErrorBoundary';
import type { NavItem } from './nav';

export type ConsoleVariant = 'super' | 'company';

function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="brand-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#615fff" /><stop offset="55%" stopColor="#863bff" /><stop offset="100%" stopColor="#00b8db" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="rgba(255,255,255,.06)" />
      <path d="M32 8 L54 20 V44 L32 56 L10 44 V20 Z" fill="none" stroke="url(#brand-g)" strokeWidth="4" strokeLinejoin="round" />
      <path d="M24 26 a10 10 0 1 0 14 11" fill="none" stroke="url(#brand-g)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="40" cy="40" r="3.2" fill="#00b8db" />
    </svg>
  );
}

export function useHashRoute(): string {
  const parse = () => window.location.hash.replace(/^#\/?/, '') || 'overview';
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onChange = () => setRoute(parse());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

function navigate(route: string) {
  window.location.hash = `#/${route}`;
}

function HealthDot() {
  const [state, setState] = useState<'ok' | 'down' | 'loading'>('loading');
  useEffect(() => {
    let alive = true;
    const probe = async () => {
      try {
        await api.get('/healthz', { unauthenticated: true, noTenant: true });
        if (alive) setState('ok');
      } catch {
        if (alive) setState('down');
      }
    };
    void probe();
    const t = setInterval(() => void probe(), 30000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return (
    <span className="row small muted" title="Gateway liveness (GET /healthz)">
      <span className={`pulse-dot ${state === 'loading' ? 'unknown' : state === 'down' ? 'down' : ''}`} />
      {state === 'ok' ? 'Gateway up' : state === 'down' ? 'Gateway down' : 'Checking…'}
    </span>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.classList.toggle('light', !next);
    try { localStorage.setItem('qirova_theme', next ? 'dark' : 'light'); } catch { /* ignore */ }
  };
  return (
    <button className="btn sm ghost" onClick={toggle} title="Toggle QIROVA brand theme (dark / light)">
      {dark ? '☀ Light' : '☾ Dark'}
    </button>
  );
}

function ActingCompanyPicker() {
  const { session, actingCompany, setActingCompanyId } = useAuth();
  const [companies, setCompanies] = useState<any[]>([]);
  useEffect(() => {
    if (session?.tier !== 'SUPER_ADMIN') return;
    api.get('/api/v1/admin/companies', { query: { limit: 200 } })
      .then((d: any) => setCompanies(Array.isArray(d) ? d : []))
      .catch(() => setCompanies([]));
  }, [session?.tier]);

  if (!session) return null;
  if (session.tier === 'COMPANY_ADMIN') {
    return (
      <span className="badge primary" title="Company Admin keys are pinned to their own company by the gateway">
        {session.companyId ? `Company ${session.companyId.slice(0, 8)}…` : 'Your company'}
      </span>
    );
  }
  if (session.tier !== 'SUPER_ADMIN') return null;
  return (
    <span className="row">
      <label className="small muted" htmlFor="acting-company">Acting company</label>
      <input
        id="acting-company"
        list="acting-companies"
        value={actingCompany}
        placeholder="required for company pages"
        style={{ width: 190 }}
        onChange={(e) => setActingCompanyId(e.target.value.trim())}
      />
      <datalist id="acting-companies">
        {companies.map((c) => <option key={c.id} value={c.id}>{c.name || c.display_name || c.id}</option>)}
      </datalist>
    </span>
  );
}

function ActingDeveloperPicker() {
  const { session, actingDeveloper, setActingDeveloperId, actingCompany } = useAuth();
  const [developers, setDevelopers] = useState<any[]>([]);
  useEffect(() => {
    if (!session || session.tier === 'DEVELOPER') return;
    api.get('/api/v1/companies/developers', { query: { limit: 200 } })
      .then((d: any) => setDevelopers(Array.isArray(d) ? d : []))
      .catch(() => setDevelopers([]));
  }, [session?.tier, actingCompany]);

  if (!session || session.tier === 'DEVELOPER') return null;
  return (
    <span className="row">
      <label className="small muted" htmlFor="acting-developer">Acting developer</label>
      <input
        id="acting-developer"
        list="acting-developers"
        value={actingDeveloper}
        placeholder="required for developer pages"
        style={{ width: 175 }}
        onChange={(e) => setActingDeveloperId(e.target.value.trim())}
      />
      <datalist id="acting-developers">
        {developers.map((d) => <option key={d.id} value={d.id}>{d.name || d.email || d.id}</option>)}
      </datalist>
    </span>
  );
}

export interface ShellProps {
  variant: ConsoleVariant;
  navItems: NavItem[];
  /** Link to the other console ('Open Company Console' / '← Super Admin Console'), if any. */
  crossLink?: { href: string; label: string } | null;
  /** e.g. 'Super Admin visiting Company Console' — shown as a top-bar badge. */
  modeBadge?: string | null;
  renderPage: (route: string) => ReactNode;
}

export function DashboardShell({ variant, navItems, crossLink, modeBadge, renderPage }: ShellProps) {
  const { session, logout } = useAuth();
  const route = useHashRoute();
  const visibleNav = useMemo(
    () => navItems.filter((n) => session && n.roles.includes(session.tier)),
    [navItems, session],
  );
  const groups = useMemo(() => {
    const out: { name: string; items: NavItem[] }[] = [];
    for (const item of visibleNav) {
      const g = out.find((x) => x.name === item.group);
      if (g) g.items.push(item);
      else out.push({ name: item.group, items: [item] });
    }
    return out;
  }, [visibleNav]);

  if (!session) return null;

  const allowedRoute = visibleNav.some((n) => n.route === route);
  const effectiveRoute = allowedRoute ? route : 'overview';
  const current = navItems.find((n) => n.route === effectiveRoute);
  const isSuper = variant === 'super';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${isSuper ? 'sidebar-super' : 'sidebar-company'}`}>
        <div className="brand">
          <div className="brand-mark">
            <Logo />
            <div>
              <div className="brand-name">QIROVA</div>
              <div className={`console-tag ${isSuper ? 'tag-super' : 'tag-company'}`}>
                {isSuper ? 'Super Admin Console' : 'Company Admin Console'}
              </div>
            </div>
          </div>
        </div>
        <nav className="nav" aria-label={`${isSuper ? 'Super Admin' : 'Company Admin'} sections`}>
          {groups.map((g) => (
            <div key={g.name}>
              <div className="nav-group">{g.name}</div>
              {g.items.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  className={`nav-item ${effectiveRoute === item.route ? 'active' : ''} ${isSuper ? 'nav-super' : 'nav-company'}`}
                  onClick={() => navigate(item.route)}
                >
                  <span className="ico" aria-hidden>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="row mb" style={{ marginBottom: 6, flexWrap: 'wrap' }}>
            <span className={`badge ${session.tier === 'SUPER_ADMIN' ? 'purple' : session.tier === 'COMPANY_ADMIN' ? 'primary' : 'cyan'}`}>
              {tierLabel(session.tier)}
            </span>
            <span className={`badge ${isSuper ? 'purple' : 'cyan'}`}>{isSuper ? 'PLATFORM CONSOLE' : 'COMPANY CONSOLE'}</span>
          </div>
          {session.companyId && <div className="mono" title={session.companyId}>company {maskKey(session.companyId, 10, 4)}</div>}
          {session.keyId && <div className="mono" title={session.keyId}>key {maskKey(session.keyId, 10, 4)}</div>}
          {crossLink && (
            <a className="btn sm mt" style={{ display: 'inline-flex', width: '100%', marginTop: 10, color: '#fff', borderColor: 'rgba(255,255,255,.35)', background: 'rgba(255,255,255,.06)' }} href={crossLink.href}>
              {crossLink.label}
            </a>
          )}
          <button className="btn sm ghost mt" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.3)', marginTop: 8 }} onClick={logout}>Sign out</button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <h1>{current?.label || 'Overview'}</h1>
          {modeBadge && <span className="badge warn">{modeBadge}</span>}
          <span className="grow" />
          <ActingCompanyPicker />
          <ActingDeveloperPicker />
          <HealthDot />
          <ThemeToggle />
          <button className="btn sm ghost" onClick={logout}>Sign out</button>
        </header>
        <main className="content">
          <ErrorBoundary label={current?.label || 'dashboard page'}>
            {renderPage(effectiveRoute)}
          </ErrorBoundary>
        </main>
        <footer className="small muted" style={{ padding: '0 22px 18px', textAlign: 'center' }}>
          QIROVA {isSuper ? 'Super Admin' : 'Company Admin'} Console · Quantum Intelligence for Resilient Operations, Vulnerability &amp; Assurance · Gateway authenticated by PQC key (X-API-Key)
        </footer>
      </div>
    </div>
  );
}
