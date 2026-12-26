import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/session';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, Modal, ConfirmDialog, JsonView,
  TextField, SelectField, JsonField, BoolField, KeyReveal, Pagination, StatusBadge,
  usePagedList, useAsync, useToast, fmtCell,
} from '../components/ui';

const COMPANY_STATUSES = ['active', 'suspended', 'deleted'];
const PLANS = ['standard', 'starter', 'professional', 'enterprise', 'platform'];

export default function CompaniesPage() {
  const { toast, } = useToast();
  const { setActingCompanyId, actingCompany } = useAuth();
  const [status, setStatus] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [issuedKey, setIssuedKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<any | null>(null);
  const [suspendOnly, setSuspendOnly] = useState(true);
  const [busy, setBusy] = useState(false);

  const list = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/admin/companies', { query: { limit, offset, status: status || undefined } }),
    [status],
  );

  // create form
  const [cName, setCName] = useState('');
  const [cDisplay, setCDisplay] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPlan, setCPlan] = useState('enterprise');
  const [cHwEnabled, setCHwEnabled] = useState(true);
  const [cRedteam, setCRedteam] = useState(true);
  const [cMigrate, setCMigrate] = useState(true);
  const [cNistStrict, setCNistStrict] = useState(true);
  const [cExpires, setCExpires] = useState<any>('365');

  const createCompany = async () => {
    setBusy(true);
    try {
      const settings: any = {
        quantum_hardware_enabled: cHwEnabled,
        allow_redteam: cRedteam,
        allow_migration: cMigrate,
        nist_pqc_strict: cNistStrict,
      };
      const body: any = { name: cName, display_name: cDisplay || undefined, billing_email: cEmail || undefined, plan: cPlan, settings };
      if (cExpires !== '') body.expires_in_days = Number(cExpires);
      const res: any = await api.post('/api/v1/admin/companies', body);
      toast(`Company ${res.name || cName} created`, 'ok');
      if (res.company_admin_key) setIssuedKey(res.company_admin_key);
      if (res.id) setActingCompanyId(res.id);
      setCreateOpen(false);
      list.reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Create failed', 'error');
    } finally { setBusy(false); }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      const res: any = await api.delete(`/api/v1/admin/companies/${confirmDelete.id}`, { query: { suspend_only: suspendOnly } });
      toast(res.message || 'Company updated', 'ok');
      setConfirmDelete(null);
      setSelected(null);
      list.reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Delete failed', 'error');
    } finally { setBusy(false); }
  };

  const issueKey = async (companyId: string) => {
    try {
      const res: any = await api.post(`/api/v1/admin/companies/${companyId}/keys`, { metadata: { purpose: 'dashboard' } });
      setIssuedKey(res.key_string);
      toast('Company Admin key issued', 'ok');
      return res;
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Issue failed', 'error');
      return null;
    }
  };

  return (
    <div>
      <PageHeader
        title="Companies"
        sub="Platform tenants. Creating a company automatically issues its Company Admin key (shown once). Select a company to act on it, or open its detail for keys and quantum-hardware access."
      />
      <KeyReveal keyString={issuedKey} label="Company Admin key" />
      <ErrorBox error={list.error} onRetry={list.reload} />

      <Card className="mb">
        <SectionTitle title="All companies" sub="GET /api/v1/admin/companies" action={
          <div className="row">
            <SelectField label="Status" value={status} onChange={setStatus} options={COMPANY_STATUSES} placeholder="All statuses" />
            <button className="btn primary" onClick={() => setCreateOpen(true)}>+ New company</button>
          </div>
        } />
        {list.loading ? <Loading /> : (
          <>
            <DataTable
              rows={list.items}
              columns={['name', 'display_name', 'status', 'plan', 'billing_email', 'created_at', 'id']}
              onRow={(r) => setSelected(r)}
              actions={(r) => (
                <div className="row">
                  <button className="btn sm" onClick={() => { setActingCompanyId(r.id); toast(`Acting company set to ${r.name || r.id}`, 'ok'); }}>
                    {actingCompany === r.id ? 'Acting ✓' : 'Act as'}
                  </button>
                  <button className="btn sm" onClick={() => issueKey(r.id)}>Issue key</button>
                </div>
              )}
            />
            <Pagination offset={list.offset} pageSize={list.pageSize} count={list.items.length} onChange={list.setOffset} />
          </>
        )}
      </Card>

      <Modal open={createOpen} title="Create company" sub="POST /api/v1/admin/companies — auto-issues a Company Admin key" onClose={() => setCreateOpen(false)}>
        <div className="form-grid">
          <TextField label="Name (slug)" required hint="e.g. acme-corp" value={cName} onChange={setCName} />
          <TextField label="Display name" value={cDisplay} onChange={setCDisplay} />
          <TextField label="Billing email" type="email" value={cEmail} onChange={setCEmail} />
          <SelectField label="Plan" value={cPlan} onChange={setCPlan} options={PLANS} />
          <TextField label="Expires in (days)" type="number" value={cExpires} onChange={setCExpires} />
        </div>
        <div className="mb" style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          <div className="small muted mb" style={{ fontWeight: 600 }}>Company Feature Policies</div>
          <div className="form-grid">
            <BoolField label="Enable Quantum Hardware (IBM QPU)" value={cHwEnabled} onChange={setCHwEnabled} />
            <BoolField label="Allow Quantum Red-Team" value={cRedteam} onChange={setCRedteam} />
            <BoolField label="Allow PQC Migration" value={cMigrate} onChange={setCMigrate} />
            <BoolField label="Enforce NIST FIPS 203/204" value={cNistStrict} onChange={setCNistStrict} />
          </div>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn" onClick={() => setCreateOpen(false)}>Cancel</button>
          <button className="btn primary" disabled={busy || !cName} onClick={createCompany}>{busy ? <span className="spinner" /> : 'Create company'}</button>
        </div>
      </Modal>

      {selected && (
        <CompanyDetail
          company={selected}
          onClose={() => setSelected(null)}
          onIssuedKey={(k) => setIssuedKey(k)}
          onSuspend={() => setConfirmDelete(selected)}
          onRefresh={list.reload}
        />
      )}

      <ConfirmDialog
        open={!!confirmDelete}
        title={suspendOnly ? 'Suspend company?' : 'Delete company?'}
        body={
          <div>
            <p>This calls <span className="mono">DELETE /api/v1/admin/companies/{fmtCell(confirmDelete?.id)}</span> with <span className="mono">suspend_only={String(suspendOnly)}</span>.</p>
            <BoolField label="Suspend only (recommended)" value={suspendOnly} onChange={setSuspendOnly} />
          </div>
        }
        confirmLabel={suspendOnly ? 'Suspend company' : 'Delete company'}
        danger
        busy={busy}
        onConfirm={doDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}

function CompanyDetail({ company, onClose, onIssuedKey, onSuspend, onRefresh }: {
  company: any; onClose: () => void; onIssuedKey: (k: string) => void; onSuspend: () => void; onRefresh: () => void;
}) {
  const { toast } = useToast();
  const { setActingCompanyId } = useAuth();
  const [displayName, setDisplayName] = useState(company.display_name || '');
  const [billingEmail, setBillingEmail] = useState(company.billing_email || '');
  const [plan, setPlan] = useState(company.plan || 'standard');
  const [status, setStatus] = useState(company.status || 'active');
  const [hwEnabled, setHwEnabled] = useState(false);
  const [hwPerJob, setHwPerJob] = useState<any>('');
  const [hwPerDay, setHwPerDay] = useState<any>('');
  const [revokeKeyId, setRevokeKeyId] = useState('');
  const [rotateKeyId, setRotateKeyId] = useState('');
  const [busy, setBusy] = useState(false);

  const detail = useAsync(() => api.get(`/api/v1/admin/companies/${company.id}`), [company.id]);
  const hw = useAsync(() => api.get(`/api/v1/admin/companies/${company.id}/hardware-access`), [company.id]);
  const keys = useAsync(
    () => api.get('/api/v1/admin/keys', { query: { company_id: company.id, limit: 100 } }),
    [company.id],
  );

  const save = async () => {
    setBusy(true);
    try {
      await api.patch(`/api/v1/admin/companies/${company.id}`, {
        display_name: displayName || undefined,
        billing_email: billingEmail || undefined,
        plan: plan || undefined,
        status: status || undefined,
      });
      toast('Company updated', 'ok');
      detail.reload();
      onRefresh();
      onClose();
    } catch (e) { toast(e instanceof Error ? e.message : 'Update failed', 'error'); } finally { setBusy(false); }
  };

  const saveHw = async () => {
    setBusy(true);
    try {
      const body: any = { enabled: hwEnabled };
      if (hwPerJob !== '') body.hardware_usd_per_job = Number(hwPerJob);
      if (hwPerDay !== '') body.hardware_usd_per_day = Number(hwPerDay);
      await api.post(`/api/v1/admin/companies/${company.id}/hardware-access`, body);
      toast('Quantum hardware access updated', 'ok');
      hw.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Update failed', 'error'); } finally { setBusy(false); }
  };

  const issue = async () => {
    try {
      const res: any = await api.post(`/api/v1/admin/companies/${company.id}/keys`, { metadata: { purpose: 'dashboard' } });
      if (res.key_string) onIssuedKey(res.key_string);
      toast('New Company Admin key issued', 'ok');
      keys.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Issue failed', 'error'); }
  };

  const revoke = async () => {
    if (!revokeKeyId) return;
    try {
      await api.delete(`/api/v1/admin/companies/${company.id}/keys/${revokeKeyId}`, { query: { reason: 'revoked_by_super_admin' } });
      toast('Key revoked', 'ok');
      setRevokeKeyId('');
      keys.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Revoke failed', 'error'); }
  };

  const rotate = async () => {
    if (!rotateKeyId) return;
    try {
      const res: any = await api.post(`/api/v1/admin/companies/${company.id}/keys/${rotateKeyId}/rotate`);
      if (res.key_string) onIssuedKey(res.key_string);
      toast('Key rotated — new key shown above (30-day grace for the old one)', 'ok');
      setRotateKeyId('');
      keys.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Rotate failed', 'error'); }
  };

  return (
    <Modal open title={`${company.name || 'Company'} — detail`} sub={`GET/PATCH /api/v1/admin/companies/${company.id}`} onClose={onClose} wide>
      <div className="row mb">
        <StatusBadge status={company.status} />
        <span className="badge mono">{company.id}</span>
        <button className="btn sm primary" onClick={() => { setActingCompanyId(company.id); toast('Acting company set', 'ok'); }}>Act as this company</button>
        <button className="btn sm danger" onClick={onSuspend}>Suspend / delete…</button>
      </div>

      <SectionTitle title="Profile" sub="PATCH /api/v1/admin/companies/{company_id}" />
      <div className="form-grid">
        <TextField label="Display name" value={displayName} onChange={setDisplayName} />
        <TextField label="Billing email" type="email" value={billingEmail} onChange={setBillingEmail} />
        <SelectField label="Plan" value={plan} onChange={setPlan} options={PLANS} />
        <SelectField label="Status" value={status} onChange={setStatus} options={COMPANY_STATUSES} />
      </div>
      <div className="row mb"><button className="btn primary" disabled={busy} onClick={save}>{busy ? <span className="spinner" /> : 'Save profile'}</button></div>
      {detail.data && <details className="mb"><summary className="small muted" style={{ cursor: 'pointer' }}>Raw company record</summary><div className="mt"><JsonView data={detail.data} /></div></details>}

      <SectionTitle title="Company Admin keys" sub="POST/DELETE …/keys, POST …/keys/{key_id}/rotate · list via GET /api/v1/admin/keys?company_id=" />
      {keys.loading ? <Loading /> : keys.error ? <ErrorBox error={keys.error} onRetry={keys.reload} /> : (
        <div className="mb">
          <DataTable rows={Array.isArray(keys.data) ? keys.data : []} columns={['key_id', 'tier', 'status', 'created_at', 'expires_at']} actions={(r) => (
            <div className="row">
              <button className="btn sm" onClick={() => setRotateKeyId(r.key_id)}>Rotate</button>
              <button className="btn sm danger" onClick={() => setRevokeKeyId(r.key_id)}>Revoke</button>
            </div>
          )} />
        </div>
      )}
      <div className="form-grid">
        <TextField label="Revoke key_id" mono value={revokeKeyId} onChange={setRevokeKeyId} placeholder="or use Revoke in the table" />
        <TextField label="Rotate key_id" mono value={rotateKeyId} onChange={setRotateKeyId} placeholder="or use Rotate in the table" />
      </div>
      <div className="row mb">
        <button className="btn" onClick={issue}>Issue new key</button>
        <button className="btn danger" disabled={!revokeKeyId} onClick={revoke}>Revoke key</button>
        <button className="btn" disabled={!rotateKeyId} onClick={rotate}>Rotate key</button>
      </div>

      <SectionTitle title="Quantum hardware access" sub={`GET/POST /api/v1/admin/companies/${company.id}/hardware-access`} />
      {hw.loading ? <Loading /> : hw.data ? <div className="mb"><JsonView data={hw.data} /></div> : null}
      <div className="form-grid">
        <BoolField label="Enabled (real IBM QPU runs)" value={hwEnabled} onChange={setHwEnabled} />
        <TextField label="Hardware USD per job (cap)" type="number" value={hwPerJob} onChange={setHwPerJob} />
        <TextField label="Hardware USD per day (cap)" type="number" value={hwPerDay} onChange={setHwPerDay} />
      </div>
      <div className="row"><button className="btn primary" disabled={busy} onClick={saveHw}>{busy ? <span className="spinner" /> : 'Save hardware access'}</button></div>
    </Modal>
  );
}
