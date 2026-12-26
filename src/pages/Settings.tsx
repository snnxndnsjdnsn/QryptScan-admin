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
  const isSuper = session?.tier === 'SUPER_ADMIN';
  const [base, setBase] = useState(getBaseUrl());
  const [company, setCompany] = useState(actingCompany || getActingCompany());
  const [developer, setDeveloper] = useState(actingDeveloper || getActingDeveloper());

  const healthz = useAsync(() => (isSuper ? api.get('/healthz', { unauthenticated: true, noTenant: true }) : Promise.resolve(null)), [isSuper]);
  const readyz = useAsync(() => (isSuper ? api.get('/readyz', { unauthenticated: true, noTenant: true }) : Promise.resolve(null)), [isSuper]);
  const health = useAsync(() => (isSuper ? api.get('/api/v1/health', { unauthenticated: true, noTenant: true }) : Promise.resolve(null)), [isSuper]);
  const info = useAsync(() => (isSuper ? api.get('/api/v1/system/info') : Promise.resolve(null)), [isSuper]);
  const root = useAsync(() => (isSuper ? api.get('/', { unauthenticated: true, noTenant: true }) : Promise.resolve(null)), [isSuper]);

  const probes = [
    { label: 'Liveness probe (unauthenticated)', run: healthz },
    { label: 'Readiness probe (unauthenticated)', run: readyz },
    { label: 'Gateway health (unauthenticated)', run: health },
    { label: 'Service info (unauthenticated)', run: root },
    { label: 'System info (authenticated)', run: info },
  ];

  return (
    <div>
      <PageHeader title="Settings" sub={isSuper ? 'Connection, workspace context, and active session.' : 'Active session details.'} />
      {isSuper && (
        <div className="grid mb">
          <Card>
            <SectionTitle title="Gateway connection" sub="Leave blank to use the default proxy." />
            <TextField label="Backend base URL" type="url" value={base} onChange={setBase} placeholder="(default proxy)" />
            <div className="row wrap">
              <button className="btn primary" onClick={() => { setBaseUrl(base); toast('Base URL saved — reload probes', 'ok'); healthz.reload(); readyz.reload(); health.reload(); root.reload(); info.reload(); }}>Save & re-probe</button>
              <button className="btn" onClick={() => { setBase(''); setBaseUrl(''); toast('Reset to default proxy', 'ok'); healthz.reload(); }}>Reset to default</button>
            </div>
          </Card>

          <Card>
            <SectionTitle title="Workspace context" sub="Active company and developer scope." />
            <TextField label="Acting company ID" mono value={company} onChange={setCompany} placeholder={(session?.companyId || 'company uuid')} />
            <TextField label="Acting developer ID" mono value={developer} onChange={setDeveloper} placeholder="developer uuid" />
            <div className="row wrap">
              <button className="btn primary" onClick={() => { setActingCompanyId(company.trim()); toast('Acting company updated', 'ok'); }}>Save company</button>
              <button className="btn" onClick={() => { setActingDeveloperId(developer.trim()); toast('Acting developer updated', 'ok'); }}>Save developer</button>
            </div>
          </Card>
        </div>
      )}

      <Card className="mb">
        <SectionTitle title="Session" sub="Current authenticated session details." />
        {session ? (
          <dl className="kv mb">
            <dt>Tier</dt><dd><span className="badge primary">{tierLabel(session.tier)}</span></dd>
            <dt>Company</dt><dd className="mono">{session.companyId || '—'}</dd>
            <dt>Key ID</dt><dd className="mono">{session.keyId || '—'}</dd>
            <dt>Key preview</dt><dd className="mono">{session.key.slice(0, 22)}…{session.key.slice(-6)}</dd>
          </dl>
        ) : <p className="muted">Not signed in.</p>}
        <button className="btn danger" onClick={logout}>Sign out</button>
      </Card>

      {isSuper && (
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
      )}
    </div>
  );
}
