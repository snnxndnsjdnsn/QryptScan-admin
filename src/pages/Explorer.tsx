import { useMemo, useState } from 'react';
import { useAuth, tierLabel } from '../auth/session';
import { PageHeader, EndpointRunner, TextField, SelectField, BoolField, Card } from '../components/ui';
import { ENDPOINTS, type Role } from '../api/endpoints';
import { SECTION_META } from './Toolkit';

const SECTIONS = Array.from(new Set(ENDPOINTS.map((e) => e.section))).sort();
const MAX_RENDER = 60;

export default function ExplorerPage() {
  const { session } = useAuth();
  const [query, setQuery] = useState('');
  const [section, setSection] = useState('');
  const [method, setMethod] = useState('');
  const [onlyMine, setOnlyMine] = useState(true);
  const [expanded, setExpanded] = useState(MAX_RENDER);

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
