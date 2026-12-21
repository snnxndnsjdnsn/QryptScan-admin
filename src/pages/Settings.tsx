import { useState } from 'react';
import { useAuth, tierLabel } from '../auth/session';
import { getBaseUrl, setBaseUrl, api, getActingCompany, getActingDeveloper } from '../api/client';
import {
  Card, SectionTitle, PageHeader, TextField, JsonView, Loading, ErrorBox,
  useAsync, useToast,
} from '../components/ui';

export default function SettingsPage() {
  const { session, logout, actingCompany, setActingCompanyId, actingDeveloper, setActingDeveloperId } = useAuth();
  const { toast } = useToast();
  const [base, setBase] = useState(getBaseUrl());
  const [company, setCompany] = useState(actingCompany || getActingCompany());
  const [developer, setDeveloper] = useState(actingDeveloper || getActingDeveloper());

  const healthz = useAsync(() => api.get('/healthz', { unauthenticated: true, noTenant: true }), []);
  const readyz = useAsync(() => api.get('/readyz', { unauthenticated: true, noTenant: true }), []);
  const health = useAsync(() => api.get('/api/v1/health', { unauthenticated: true, noTenant: true }), []);
  const info = useAsync(() => api.get('/api/v1/system/info'), []);
  const root = useAsync(() => api.get('/', { unauthenticated: true, noTenant: true }), []);

  const probes = [
    { label: 'GET /healthz (unauthenticated)', run: healthz },
    { label: 'GET /readyz (unauthenticated)', run: readyz },
    { label: 'GET /api/v1/health (unauthenticated)', run: health },
    { label: 'GET / (service info, unauthenticated)', run: root },
    { label: 'GET /api/v1/system/info (authenticated)', run: info },
  ];

  return (
    <div>
      <PageHeader title="Settings" sub="Connection, tenant context and session. Changes apply immediately; everything is stored locally in this browser only." />
      <div className="grid cols-2 mb">
        <Card>
          <SectionTitle title="Gateway connection" sub="Default (blank) = same-origin Vite proxy → http://192.168.1.43:8000. Direct URLs work only if the gateway allows your origin (it currently rejects CORS preflights, so prefer the proxy)." />
          <TextField label="Backend base URL" type="url" value={base} onChange={setBase} placeholder="(blank — use proxy)" />
          <div className="row wrap">
            <button className="btn primary" onClick={() => { setBaseUrl(base); toast('Base URL saved — reload probes', 'ok'); healthz.reload(); readyz.reload(); health.reload(); root.reload(); info.reload(); }}>Save & re-probe</button>
            <button className="btn" onClick={() => { setBase(''); setBaseUrl(''); toast('Reset to same-origin proxy', 'ok'); healthz.reload(); }}>Reset to proxy</button>
          </div>
          <p className="small muted mt">Production note: serve this build behind the same origin as the gateway (e.g. gateway <span className="mono">/app</span> static mount or a reverse proxy for <span className="mono">/api</span>) and leave the base URL blank.</p>
        </Card>

        <Card>
          <SectionTitle title="Tenant context" sub="Super Admin: ?company_id= is injected on company-scoped routes. Admin tiers: ?developer_id= on developer-scoped routes (Company Admin / Super Admin). Company Admins are pinned to their own company." />
          <TextField label="Acting company ID" mono value={company} onChange={setCompany} placeholder={(session?.companyId || 'company uuid (Super Admin)')} />
          <TextField label="Acting developer ID" mono value={developer} onChange={setDeveloper} placeholder="developer uuid (admin tiers)" />
          <div className="row wrap">
            <button className="btn primary" onClick={() => { setActingCompanyId(company.trim()); toast('Acting company updated', 'ok'); }}>Save company</button>
            <button className="btn" onClick={() => { setActingDeveloperId(developer.trim()); toast('Acting developer updated', 'ok'); }}>Save developer</button>
          </div>
          {session?.tier === 'COMPANY_ADMIN' && <p className="small muted mt">Your key is company-scoped to <span className="mono">{session.companyId || 'its owner company'}</span>; the acting-company value is display-only for this tier.</p>}
        </Card>
      </div>

      <Card className="mb">
        <SectionTitle title="Session" sub="PQC key material lives only in sessionStorage (this tab). It is sent as X-API-Key on every gateway call." />
        {session ? (
          <dl className="kv mb">
            <dt>Tier</dt><dd><span className="badge primary">{tierLabel(session.tier)}</span></dd>
            <dt>Company (from key)</dt><dd className="mono">{session.companyId || '— (platform / self scoped)'}</dd>
            <dt>Key ID (from key)</dt><dd className="mono">{session.keyId || '—'}</dd>
            <dt>Key preview</dt><dd className="mono">{session.key.slice(0, 22)}…{session.key.slice(-6)}</dd>
          </dl>
        ) : <p className="muted">Not signed in.</p>}
        <button className="btn danger" onClick={logout}>Sign out (clear key from this tab)</button>
      </Card>

      <Card>
        <SectionTitle title="Connectivity probes" sub="Live checks against the configured gateway" action={<button className="btn sm" onClick={() => probes.forEach((p) => p.run.reload())}>Re-run all</button>} />
        {probes.map((p) => (
          <div key={p.label} className="mb">
            <div className="row spread">
              <strong className="small">{p.label}</strong>
              {p.run.loading ? <span className="spinner" /> : p.run.error ? <span className="badge bad">failed</span> : <span className="badge ok">ok</span>}
            </div>
            {p.run.loading ? <Loading /> : p.run.error ? <ErrorBox error={p.run.error} onRetry={p.run.reload} /> : p.run.data ? <div className="mt"><JsonView data={p.run.data} /></div> : null}
          </div>
        ))}
      </Card>
    </div>
  );
}
