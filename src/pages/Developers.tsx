import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/session';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, Modal, ConfirmDialog, JsonView,
  TextField, SelectField, JsonField, BoolField, KeyReveal, Pagination, StatusBadge, Tabs,
  usePagedList, useAsync, useToast, fmtCell,
} from '../components/ui';

export const FEATURES = ['scan', 'classify', 'risk', 'remediate', 'chat', 'migrate', 'quantum', 'quantum_hardware', 'rag', 'cbom'];
export const LIMIT_KEYS = ['requests_per_minute', 'requests_per_day', 'tokens_per_month', 'concurrent_sessions', 'hardware_usd_per_day', 'hardware_usd_per_job'];

/** Keys issued this browser session (key_id only — key material is never persisted). */
const ISSUED_KEY = 'qirova_issued_keys';
function loadIssued(): Record<string, { key_id: string; expires_at?: string }[]> {
  try { return JSON.parse(localStorage.getItem(ISSUED_KEY) || '{}'); } catch { return {}; }
}
function rememberIssued(devId: string, keyId: string, expiresAt?: string) {
  const all = loadIssued();
  all[devId] = [...(all[devId] || []), { key_id: keyId, expires_at: expiresAt }];
  try { localStorage.setItem(ISSUED_KEY, JSON.stringify(all)); } catch { /* ignore */ }
}

export default function DevelopersPage() {
  const { toast } = useToast();
  const { session, actingCompany } = useAuth();
  const [status, setStatus] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [issuedKey, setIssuedKey] = useState<string | null>(null);

  const list = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/companies/developers', { query: { limit, offset, status: status || undefined } }),
    [status, actingCompany],
  );

  const companyLimits = useAsync(() => api.get('/api/v1/companies/limits'), [actingCompany]);
  const [aggLimits, setAggLimits] = useState('{}');
  const [aggInit, setAggInit] = useState(false);
  if (companyLimits.data && !aggInit) {
    setAggLimits(JSON.stringify((companyLimits.data as any).limits ?? companyLimits.data, null, 2));
    setAggInit(true);
  }

  const saveCompanyLimits = async () => {
    try {
      const limits = JSON.parse(aggLimits || '{}');
      await api.patch('/api/v1/companies/limits', { limits });
      toast('Company aggregate limits updated', 'ok');
      companyLimits.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Update failed', 'error'); }
  };

  if (session?.tier === 'DEVELOPER') {
    return (
      <div>
        <PageHeader title="Developers" sub="Developer keys are self-scoped — use the “My profile & keys” page instead." />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Developers"
        sub={session?.tier === 'SUPER_ADMIN'
          ? 'Company developers for the Acting company (top bar). Developer-scoped calls inject ?company_id= automatically.'
          : 'Your company\'s developers: keys, per-feature grants and usage limits.'}
      />
      <KeyReveal keyString={issuedKey} label="Developer key" />
      <ErrorBox error={list.error} onRetry={list.reload} />

      <Card className="mb">
        <SectionTitle title="All developers" sub="GET /api/v1/companies/developers" action={
          <div className="row">
            <SelectField label="Status" value={status} onChange={setStatus} options={['active', 'suspended', 'deleted']} placeholder="All statuses" />
            <button className="btn primary" onClick={() => setCreateOpen(true)}>+ New developer</button>
          </div>
        } />
        {list.loading ? <Loading /> : (
          <>
            <DataTable
              rows={list.items}
              columns={['name', 'email', 'status', 'created_at', 'id']}
              onRow={(r) => setSelected(r)}
              actions={(r) => <span className="small muted">Manage →</span>}
            />
            <Pagination offset={list.offset} pageSize={list.pageSize} count={list.items.length} onChange={list.setOffset} />
          </>
        )}
      </Card>

      <Card>
        <SectionTitle title="Company aggregate limits" sub="GET/PATCH /api/v1/companies/limits — ceilings applied across the whole company" />
        {companyLimits.loading ? <Loading /> : companyLimits.error ? <ErrorBox error={companyLimits.error} onRetry={companyLimits.reload} /> : (
          <>
            <JsonField label="Limits (JSON)" hint={LIMIT_KEYS.join(', ')} rows={4} value={aggLimits} onChange={setAggLimits} />
            <button className="btn primary" onClick={saveCompanyLimits}>Save company limits</button>
          </>
        )}
      </Card>

      {createOpen && (
        <CreateDeveloper
          onClose={() => setCreateOpen(false)}
          onCreated={(keyString?: string | null) => {
            if (keyString) setIssuedKey(keyString);
            setCreateOpen(false);
            list.reload();
          }}
        />
      )}

      {selected && (
        <DeveloperDetail
          developer={selected}
          onClose={() => setSelected(null)}
          onIssuedKey={(k) => setIssuedKey(k)}
          onRefresh={list.reload}
        />
      )}
    </div>
  );
}

function CreateDeveloper({ onClose, onCreated }: { onClose: () => void; onCreated: (keyString?: string | null) => void }) {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [features, setFeatures] = useState('{}');
  const [limits, setLimits] = useState('{}');
  const [expires, setExpires] = useState<any>('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const body: any = { name, email };
      if (features.trim() && features.trim() !== '{}') body.features = JSON.parse(features);
      if (limits.trim() && limits.trim() !== '{}') body.limits = JSON.parse(limits);
      if (expires !== '') body.expires_in_days = Number(expires);
      const res: any = await api.post('/api/v1/companies/developers', body);
      toast(`Developer ${res.name || name} created`, 'ok');
      if (res.id && res.key_string) {
        const parsed = res.key_string.split('.');
        if (parsed.length === 8) rememberIssued(res.id, parsed[3]);
      }
      onCreated(res.key_string || null);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Create failed', 'error');
    } finally { setBusy(false); }
  };

  return (
    <Modal open title="Create developer" sub="POST /api/v1/companies/developers — response includes the developer key (shown once)" onClose={onClose}>
      <div className="form-grid">
        <TextField label="Name" required value={name} onChange={setName} />
        <TextField label="Email" type="email" required value={email} onChange={setEmail} />
        <TextField label="Expires in (days)" type="number" value={expires} onChange={setExpires} />
      </div>
      <JsonField label="Features" hint={`e.g. {"scan":{"enabled":true,"limit":1000}} · names: ${FEATURES.join(', ')}`} rows={3} value={features} onChange={setFeatures} />
      <JsonField label="Limits" hint={LIMIT_KEYS.join(', ')} rows={3} value={limits} onChange={setLimits} />
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn primary" disabled={busy || !name || !email} onClick={submit}>{busy ? <span className="spinner" /> : 'Create developer'}</button>
      </div>
    </Modal>
  );
}

function DeveloperDetail({ developer, onClose, onIssuedKey, onRefresh }: {
  developer: any; onClose: () => void; onIssuedKey: (k: string) => void; onRefresh: () => void;
}) {
  const { toast } = useToast();
  const devId = developer.id;
  const [tab, setTab] = useState('overview');
  const [name, setName] = useState(developer.name || '');
  const [status, setStatus] = useState(developer.status || 'active');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [suspendOnly, setSuspendOnly] = useState(true);
  const [busy, setBusy] = useState(false);

  const detail = useAsync(() => api.get(`/api/v1/companies/developers/${devId}`), [devId]);
  const features = useAsync(() => api.get(`/api/v1/companies/developers/${devId}/features`), [devId]);
  const limits = useAsync(() => api.get(`/api/v1/companies/developers/${devId}/limits`), [devId]);

  const [grantFeature, setGrantFeature] = useState('scan');
  const [grantEnabled, setGrantEnabled] = useState(true);
  const [grantLimits, setGrantLimits] = useState('{}');
  const [updFeature, setUpdFeature] = useState('');
  const [updBody, setUpdBody] = useState('{"enabled":true}');
  const [devLimits, setDevLimits] = useState('');
  const [devLimitsInit, setDevLimitsInit] = useState(false);
  if (limits.data && !devLimitsInit) {
    setDevLimits(JSON.stringify((limits.data as any).limits ?? limits.data, null, 2));
    setDevLimitsInit(true);
  }

  const [manualKeyId, setManualKeyId] = useState('');
  const issued = loadIssued()[devId] || [];

  const saveProfile = async () => {
    setBusy(true);
    try {
      await api.patch(`/api/v1/companies/developers/${devId}`, { name: name || undefined, status: status || undefined });
      toast('Developer updated', 'ok');
      detail.reload();
      onRefresh();
    } catch (e) { toast(e instanceof Error ? e.message : 'Update failed', 'error'); } finally { setBusy(false); }
  };

  const doDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/api/v1/companies/developers/${devId}`, { query: { suspend_only: suspendOnly } });
      toast('Developer suspended/deleted', 'ok');
      setConfirmDelete(false);
      onRefresh();
      onClose();
    } catch (e) { toast(e instanceof Error ? e.message : 'Delete failed', 'error'); } finally { setBusy(false); }
  };

  const issueKey = async () => {
    try {
      const res: any = await api.post(`/api/v1/companies/developers/${devId}/keys`, { expires_in_days: undefined });
      if (res.key_string) onIssuedKey(res.key_string);
      if (res.key_id) rememberIssued(devId, res.key_id, res.expires_at);
      toast('Developer key issued', 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : 'Issue failed', 'error'); }
  };

  const revokeKey = async (keyId: string) => {
    try {
      await api.delete(`/api/v1/companies/developers/${devId}/keys/${keyId}`, { query: { reason: 'revoked_by_company_admin' } });
      toast('Key revoked', 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : 'Revoke failed', 'error'); }
  };

  const rotateKey = async (keyId: string) => {
    try {
      const res: any = await api.post(`/api/v1/companies/developers/${devId}/keys/${keyId}/rotate`);
      if (res.key_string) onIssuedKey(res.key_string);
      if (res.key_id) rememberIssued(devId, res.key_id, res.expires_at);
      toast('Key rotated — new key shown above', 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : 'Rotate failed', 'error'); }
  };

  const grant = async () => {
    try {
      const body: any = { feature: grantFeature, enabled: grantEnabled };
      if (grantLimits.trim() !== '{}') body.limits = JSON.parse(grantLimits);
      await api.post(`/api/v1/companies/developers/${devId}/features`, body);
      toast(`Feature ${grantFeature} granted`, 'ok');
      features.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Grant failed', 'error'); }
  };

  const updateFeature = async () => {
    if (!updFeature) return;
    try {
      await api.patch(`/api/v1/companies/developers/${devId}/features/${updFeature}`, JSON.parse(updBody || '{}'));
      toast('Feature updated', 'ok');
      features.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Update failed', 'error'); }
  };

  const revokeFeature = async (feature: string) => {
    try {
      await api.delete(`/api/v1/companies/developers/${devId}/features/${feature}`);
      toast(`Feature ${feature} revoked`, 'ok');
      features.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Revoke failed', 'error'); }
  };

  const saveLimits = async () => {
    try {
      await api.patch(`/api/v1/companies/developers/${devId}/limits`, { limits: JSON.parse(devLimits || '{}') });
      toast('Developer limits updated', 'ok');
      limits.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Update failed', 'error'); }
  };

  return (
    <Modal open title={`${developer.name || 'Developer'} — detail`} sub={`Developer ${devId}`} onClose={onClose} wide>
      <div className="row mb">
        <StatusBadge status={developer.status} />
        <span className="badge mono">{developer.email}</span>
        <button className="btn sm danger" onClick={() => setConfirmDelete(true)}>Suspend / delete…</button>
      </div>
      <Tabs tabs={[
        { id: 'overview', label: 'Overview & keys' },
        { id: 'features', label: 'Features' },
        { id: 'limits', label: 'Limits' },
      ]} active={tab} onChange={setTab} />

      {tab === 'overview' && (
        <div>
          <div className="form-grid">
            <TextField label="Name" value={name} onChange={setName} />
            <SelectField label="Status" value={status} onChange={setStatus} options={['active', 'suspended', 'deleted']} />
          </div>
          <div className="row mb"><button className="btn primary" disabled={busy} onClick={saveProfile}>{busy ? <span className="spinner" /> : 'Save profile'}</button></div>
          {detail.data && <div className="mb"><JsonView data={detail.data} title="Developer record" /></div>}

          <SectionTitle title="Developer keys" sub="POST …/keys · DELETE …/keys/{key_id} · POST …/keys/{key_id}/rotate" />
          <p className="muted small">Key material is shown only at issuance. Keys issued in this browser are listed below by key_id for revoke/rotate; otherwise enter a key_id manually.</p>
          {issued.length > 0 ? (
            <div className="mb">
              <DataTable rows={issued} columns={['key_id', 'expires_at']} actions={(r) => (
                <div className="row">
                  <button className="btn sm" onClick={() => rotateKey(r.key_id)}>Rotate</button>
                  <button className="btn sm danger" onClick={() => revokeKey(r.key_id)}>Revoke</button>
                </div>
              )} />
            </div>
          ) : <div className="muted small mb">No keys issued from this browser yet.</div>}
          <div className="form-grid">
            <TextField label="Key ID (manual)" mono value={manualKeyId} onChange={setManualKeyId} />
          </div>
          <div className="row">
            <button className="btn primary" onClick={issueKey}>Issue developer key</button>
            <button className="btn" disabled={!manualKeyId} onClick={() => rotateKey(manualKeyId)}>Rotate manual key</button>
            <button className="btn danger" disabled={!manualKeyId} onClick={() => revokeKey(manualKeyId)}>Revoke manual key</button>
          </div>
        </div>
      )}

      {tab === 'features' && (
        <div>
          {features.loading ? <Loading /> : features.error ? <ErrorBox error={features.error} onRetry={features.reload} /> : (
            <div className="mb"><JsonView data={features.data} title="Current feature grants" /></div>
          )}
          <SectionTitle title="Grant feature" sub="POST /api/v1/companies/developers/{developer_id}/features" />
          <div className="form-grid">
            <SelectField label="Feature" value={grantFeature} onChange={setGrantFeature} options={FEATURES} />
            <JsonField label="Limits for this feature" rows={2} value={grantLimits} onChange={setGrantLimits} placeholder='{"limit":1000}' />
          </div>
          <BoolField label="Enabled" value={grantEnabled} onChange={setGrantEnabled} />
          <div className="row mb"><button className="btn primary" onClick={grant}>Grant / update feature</button></div>

          <SectionTitle title="Update / revoke" sub="PATCH/DELETE …/features/{feature}" />
          <div className="form-grid">
            <SelectField label="Feature" value={updFeature} onChange={setUpdFeature} options={FEATURES} placeholder="Select feature…" />
            <JsonField label="Update body" rows={2} value={updBody} onChange={setUpdBody} placeholder='{"enabled":false,"limits":{"limit":50}}' />
          </div>
          <div className="row">
            <button className="btn" disabled={!updFeature} onClick={updateFeature}>Update feature</button>
            <button className="btn danger" disabled={!updFeature} onClick={() => revokeFeature(updFeature)}>Revoke feature</button>
          </div>
          <p className="small muted mt">Available features: {FEATURES.join(', ')}.</p>
        </div>
      )}

      {tab === 'limits' && (
        <div>
          {limits.loading ? <Loading /> : limits.error ? <ErrorBox error={limits.error} onRetry={limits.reload} /> : (
            <>
              <JsonField label="Developer limits (JSON)" hint={LIMIT_KEYS.join(', ')} rows={6} value={devLimits} onChange={setDevLimits} />
              <button className="btn primary" onClick={saveLimits}>Save developer limits</button>
              <p className="small muted mt">Hardware caps (<span className="mono">hardware_usd_per_job/day</span>) are further capped by the company hardware-access grant.</p>
            </>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title={suspendOnly ? 'Suspend developer?' : 'Delete developer?'}
        body={
          <div>
            <p>Developer <strong>{fmtCell(developer.name)}</strong> (<span className="mono">{devId}</span>) — <span className="mono">suspend_only={String(suspendOnly)}</span>.</p>
            <BoolField label="Suspend only (recommended)" value={suspendOnly} onChange={setSuspendOnly} />
          </div>
        }
        confirmLabel={suspendOnly ? 'Suspend developer' : 'Delete developer'}
        danger
        busy={busy}
        onConfirm={doDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </Modal>
  );
}
