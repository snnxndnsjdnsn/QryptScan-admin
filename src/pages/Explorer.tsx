import { useEffect, useMemo, useState } from 'react';
import { useAuth, tierLabel } from '../auth/session';
import { PageHeader, EndpointRunner, TextField, SelectField, BoolField, Card } from '../components/ui';
import { ENDPOINTS, type Role } from '../api/endpoints';
import { SECTION_META } from './Toolkit';

const SECTIONS = Array.from(new Set(ENDPOINTS.map((e) => e.section))).sort();
const MAX_RENDER = 60;

/** Read explorer filters from the URL hash (#/explorer?q=…&section=…&method=…&all=1)
 *  so a filtered view can be shared / bookmarked / reloaded. */
function initialFilters(): { q: string; section: string; method: string; onlyMine: boolean } {
  try {
    const qs = window.location.hash.split('?')[1] || '';
    const p = new URLSearchParams(qs);
    return {
      q: p.get('q') || '',
      section: p.get('section') || '',
      method: p.get('method') || '',
      onlyMine: p.get('all') !== '1',
    };
  } catch {
    return { q: '', section: '', method: '', onlyMine: true };
  }
}

export default function ExplorerPage() {
  const { session } = useAuth();
  const init = useMemo(initialFilters, []);
  const [query, setQuery] = useState(init.q);
  const [section, setSection] = useState(init.section);
  const [method, setMethod] = useState(init.method);
  const [onlyMine, setOnlyMine] = useState(init.onlyMine);
  const [expanded, setExpanded] = useState(MAX_RENDER);

  /** Mirror the current filters into the URL hash (replaceState — no history spam). */
  const syncUrl = (q: string, sec: string, met: string, mine: boolean) => {
    try {
      const p = new URLSearchParams();
      if (q) p.set('q', q);
      if (sec) p.set('section', sec);
      if (met) p.set('method', met);
      if (!mine) p.set('all', '1');
      const qs = p.toString();
      const base = window.location.hash.split('?')[0];
      const next = qs ? `${base}?${qs}` : base;
      if (next !== window.location.hash) window.history.replaceState(null, '', next);
    } catch { /* ignore */ }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENDPOINTS.filter((e) => {
      if (section && e.section !== section) return false;
      if (method && e.method !== method) return false;
      if (onlyMine && session && !e.roles.includes(session.tier)) return false;
      if (!q) return true;
      return `${e.method} ${e.path} ${e.title} ${e.section} ${e.bodySchema || ''}`.toLowerCase().includes(q);
    });
  }, [query, section, method, onlyMine, session]);

  const visible = filtered.slice(0, expanded);
  const roleBadge = (roles: Role[]): string => roles.map((r) => (r === 'SUPER_ADMIN' ? 'SA' : r === 'COMPANY_ADMIN' ? 'CA' : 'DEV')).join(' · ');

  // Keep the URL in sync with the filters so views are shareable/bookmarkable.
  useEffect(() => { syncUrl(query, section, method, onlyMine); }, [query, section, method, onlyMine]);

  return (
    <div>
      <PageHeader
        title="API Explorer"
        sub={`Every operation in the live gateway OpenAPI spec (${ENDPOINTS.length} operations) with schema-generated forms. Bespoke pages cover the main business flows; this explorer guarantees no endpoint is unreachable. Registry generated ${'from the live spec'} — regenerate with npm run gen:endpoints.`}
      />
      <Card className="mb">
        <div className="form-grid">
          <TextField label="Search" value={query} onChange={setQuery} placeholder="path, title, schema, section…" />
          <SelectField label="Section" value={section} onChange={setSection} options={SECTIONS} placeholder="All sections" />
          <SelectField label="Method" value={method} onChange={setMethod} options={['GET', 'POST', 'PATCH', 'PUT', 'DELETE']} placeholder="All methods" />
        </div>
        <BoolField label={`Only endpoints for my tier (${session ? tierLabel(session.tier) : '—'})`} value={onlyMine} onChange={setOnlyMine} />
        <div className="small muted">{filtered.length} matching endpoint(s) · showing {visible.length}</div>
      </Card>

      {visible.map((ep) => (
        <div key={ep.id}>
          <div className="row mb" style={{ marginTop: -4 }}>
            <span className="badge mono">{ep.section}</span>
            <span className="badge info">{roleBadge(ep.roles)}</span>
            {SECTION_META[ep.section] && <span className="small muted">{SECTION_META[ep.section].title}</span>}
          </div>
          <EndpointRunner endpoint={ep} />
        </div>
      ))}

      {filtered.length > expanded && (
        <button className="btn" onClick={() => setExpanded((n) => n + MAX_RENDER)}>
          Show more ({filtered.length - expanded} remaining)
        </button>
      )}
      {filtered.length === 0 && <div className="alert warn">No endpoints match. Try clearing filters or disabling “only my tier”.</div>}
    </div>
  );
}
