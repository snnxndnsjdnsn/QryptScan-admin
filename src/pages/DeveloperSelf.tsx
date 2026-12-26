import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/session';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, JsonView, Tabs,
  useAsync, useToast, DataTable, Pagination, usePagedList, TextField, EndpointRunner,
} from '../components/ui';
import { endpointById } from '../api/endpoints';

const byId = (id: string) => endpointById(id)!;

/**
 * Developer self-service (DEVELOPER tier = own data).
 * COMPANY_ADMIN / SUPER_ADMIN reach the same endpoints by passing
 * ?developer_id= — the dashboard injects it from the Acting developer
 * selector in the top bar (gateway returns 400 without it).
 */
export default function DeveloperSelfPage() {
  const { session } = useAuth();
  const [tab, setTab] = useState('profile');
  return (
    <div>
      <PageHeader
        title="My profile & keys"
        sub="Developer profile, usage, limits, feature grants, and key rotation."
      />
      <Tabs tabs={[
        { id: 'profile', label: 'Profile · usage · limits · features' },
        { id: 'billing', label: 'My billing' },
        { id: 'keys', label: 'Key rotation & migrations' },
      ]} active={tab} onChange={setTab} />
      {tab === 'profile' && <ProfileTab />}
      {tab === 'billing' && <DevBillingTab />}
      {tab === 'keys' && <KeysTab />}
    </div>
  );
}

function ProfileTab() {
  const profile = useAsync(() => api.get('/api/v1/developers/profile'), []);
  const usage = useAsync(() => api.get('/api/v1/developers/usage'), []);
  const limits = useAsync(() => api.get('/api/v1/developers/limits'), []);
  const features = useAsync(() => api.get('/api/v1/developers/features'), []);
  const [fixLimit, setFixLimit] = useState(100);
  const fixes = useAsync(() => api.get('/api/v1/developers/bug-fixes', { query: { limit: fixLimit } }), [fixLimit]);

  const err = profile.error || usage.error || limits.error || features.error;
  return (
    <div>
      <ErrorBox error={err} onRetry={() => { profile.reload(); usage.reload(); limits.reload(); features.reload(); }} />
      <div className="grid mb">
        <Card>
          <SectionTitle title="Profile" sub="Developer account details" />
          {profile.loading ? <Loading /> : profile.data ? <JsonView data={profile.data} /> : <div className="muted">No data</div>}
        </Card>
        <Card>
          <SectionTitle title="Usage stats" sub="Request & token consumption" />
          {usage.loading ? <Loading /> : usage.data ? <JsonView data={usage.data} /> : <div className="muted">No data</div>}
        </Card>
      </div>
      <div className="grid mb">
        <Card>
          <SectionTitle title="Limits" sub="Rate, token & hardware ceilings" />
          {limits.loading ? <Loading /> : limits.data ? <JsonView data={limits.data} /> : <div className="muted">No data</div>}
        </Card>
        <Card>
          <SectionTitle title="Enabled features" sub="Granted capabilities" />
          {features.loading ? <Loading /> : features.data ? <JsonView data={features.data} /> : <div className="muted">No data</div>}
        </Card>
      </div>
      <Card>
        <SectionTitle title="Bug-fix history" sub="Recorded cryptographic fixes" action={
          <TextField label="Limit" type="number" value={fixLimit} onChange={(v) => setFixLimit(Number(v) || 100)} />
        } />
        {fixes.loading ? <Loading /> : fixes.error ? <ErrorBox error={fixes.error} onRetry={fixes.reload} /> : fixes.data ? <JsonView data={fixes.data} /> : null}
      </Card>
    </div>
  );
}

function DevBillingTab() {
  const { toast } = useToast();
  const [days, setDays] = useState(30);
  const [invStatus, setInvStatus] = useState('');
  const usage = useAsync(() => api.get('/api/v1/developer/billing/usage'), []);
  const history = useAsync(() => api.get('/api/v1/developer/billing/usage/history', { query: { days } }), [days]);
  const limits = useAsync(() => api.get('/api/v1/developer/billing/limits'), []);
  const invoices = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/developer/billing/invoices', { query: { limit, offset, status: invStatus || undefined } }),
    [invStatus],
  );
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  const openInvoice = async (row: any) => {
    try {
      const fresh: any = await api.get(`/api/v1/developer/billing/invoices/${row.id}`);
      setSelectedInvoice(fresh);
    } catch (e) { toast(e instanceof Error ? e.message : 'Failed to load invoice status', 'error'); }
  };

  return (
    <div>
      <div className="alert info mb">Developer billing is intentionally pricing-free: usage quantities, limits and invoice statuses only — no amounts. Use the cost estimator below for a read-only hypothetical estimate.</div>
      <div className="grid mb">
        <Card>
          <SectionTitle title="Current period usage" sub="Active cycle consumption" />
          {usage.loading ? <Loading /> : usage.error ? <ErrorBox error={usage.error} onRetry={usage.reload} /> : usage.data ? <JsonView data={usage.data} /> : null}
        </Card>
        <Card>
          <SectionTitle title="Usage limits" sub="Configured ceilings for your key" />
          {limits.loading ? <Loading /> : limits.error ? <ErrorBox error={limits.error} onRetry={limits.reload} /> : limits.data ? <JsonView data={limits.data} /> : null}
        </Card>
      </div>
      <Card className="mb">
        <SectionTitle title="Usage history" sub="Historical consumption breakdown" action={
          <div className="row">{[7, 30, 90].map((d) => <button key={d} className={`btn sm ${days === d ? 'primary' : ''}`} onClick={() => setDays(d)}>{d} days</button>)}</div>
        } />
        {history.loading ? <Loading /> : history.error ? <ErrorBox error={history.error} onRetry={history.reload} /> : history.data ? <JsonView data={history.data} /> : null}
      </Card>
      <Card className="mb">
        <SectionTitle title="Company invoices (status only)" sub="Invoice billing periods & current statuses" action={
          <TextField label="Status filter" value={invStatus} onChange={setInvStatus} placeholder="paid, sent…" />
        } />
        {invoices.loading ? <Loading /> : invoices.error ? <ErrorBox error={invoices.error} onRetry={invoices.reload} /> : (
          <>
            <DataTable rows={invoices.items} columns={['invoice_number', 'period_start', 'period_end', 'status', 'due_at']} onRow={openInvoice} />
            <Pagination offset={invoices.offset} pageSize={invoices.pageSize} count={invoices.items.length} onChange={invoices.setOffset} />
          </>
        )}
        {selectedInvoice && (
          <div className="mt">
            <SectionTitle title="Invoice status" sub="Billing period & status details" action={<button className="btn sm ghost" onClick={() => setSelectedInvoice(null)}>Close</button>} />
            <JsonView data={selectedInvoice} />
          </div>
        )}
      </Card>
      <Card>
        <SectionTitle title="Estimate cost (read-only)" sub="Run a hypothetical cost estimate for a metric and quantity" />
        <EndpointRunner endpoint={byId('POST /api/v1/developer/billing/estimate-cost')} />
      </Card>
    </div>
  );
}

function KeysTab() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [rotateResult, setRotateResult] = useState<any>(null);

  const rotate = async () => {
    setBusy(true);
    try {
      const res: any = await api.post('/api/v1/developers/key/rotate');
      setRotateResult(res);
      toast('Key rotation requested — the new key is in the response (shown once)', 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : 'Rotation failed', 'error'); } finally { setBusy(false); }
  };

  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Rotate my key" sub="Generate a new developer API key" />
        <p className="muted">Request a fresh developer key. If the gateway returns new key material, copy it immediately — it is shown only once. Then sign back in with the new key.</p>
        <button className="btn primary" disabled={busy} onClick={rotate}>{busy ? <span className="spinner" /> : 'Request key rotation'}</button>
        {rotateResult && <div className="mt"><JsonView data={rotateResult} title="Rotation response" /></div>}
      </Card>
      <Card>
        <SectionTitle title="Execute migration in my workspace" sub="Run a configured migration with input parameters" />
        <EndpointRunner endpoint={byId('POST /api/v1/developers/migration/execute')} />
      </Card>
    </div>
  );
}
