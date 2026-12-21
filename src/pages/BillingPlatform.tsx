import { useState } from 'react';
import { api } from '../api/client';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, Modal, JsonView,
  TextField, SelectField, JsonField, BoolField, EndpointRunner, Tabs,
  usePagedList, useAsync, useToast, fmtCell, Pagination,
} from '../components/ui';
import { endpointById } from '../api/endpoints';

const PLAN_TIERS = ['starter', 'professional', 'enterprise', 'platform'];
const byId = (id: string) => endpointById(id)!;

export default function BillingPlatformPage() {
  const [tab, setTab] = useState('plans');
  return (
    <div>
      <PageHeader title="Platform billing" sub="Super Admin billing control plane: plan definitions, company billing profiles, the full invoice lifecycle (generate → approve → send → paid), payments, pricing rules, FX rates and credits." />
      <Tabs tabs={[
        { id: 'plans', label: 'Plans' },
        { id: 'profiles', label: 'Company profiles' },
        { id: 'invoices', label: 'Invoices' },
        { id: 'payments', label: 'Payments' },
        { id: 'rules', label: 'Pricing & FX & credits' },
        { id: 'metrics', label: 'Usage metrics & audit' },
      ]} active={tab} onChange={setTab} />
      {tab === 'plans' && <PlansTab />}
      {tab === 'profiles' && <ProfilesTab />}
      {tab === 'invoices' && <InvoicesTab />}
      {tab === 'payments' && <PaymentsTab />}
      {tab === 'rules' && <RulesTab />}
      {tab === 'metrics' && <MetricsTab />}
    </div>
  );
}

/* ---------------- Plans ---------------- */
function PlansTab() {
  const { toast } = useToast();
  const plans = useAsync(() => api.get('/api/v1/admin/billing/plans'), []);
  const [selectedTier, setSelectedTier] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const detail = useAsync(
    async () => (selectedTier ? api.get(`/api/v1/admin/billing/plans/${selectedTier}`) : null),
    [selectedTier],
  );
  const rows: any[] = Array.isArray(plans.data) ? plans.data : ((plans.data as any)?.plans ?? []);

  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Plan definitions" sub="GET /api/v1/admin/billing/plans" action={<button className="btn primary" onClick={() => setCreateOpen(true)}>+ New plan</button>} />
        {plans.loading ? <Loading /> : plans.error ? <ErrorBox error={plans.error} onRetry={plans.reload} /> : (
          <DataTable rows={rows} columns={['tier', 'name', 'base_price_usd', 'annual_discount_pct', 'included_dev_seats', 'included_admin_seats', 'updated_at']}
            onRow={(r) => setSelectedTier(r.tier)} />
        )}
      </Card>

      {selectedTier && (
        <Card className="mb">
          <SectionTitle title={`Plan: ${selectedTier}`} sub={`GET /api/v1/admin/billing/plans/${selectedTier} · PATCH below (all fields optional)`} />
          {detail.loading ? <Loading /> : detail.error ? <ErrorBox error={detail.error} onRetry={detail.reload} /> : detail.data ? <div className="mb"><JsonView data={detail.data} /></div> : null}
          <EndpointRunner endpoint={byId('PATCH /api/v1/admin/billing/plans/{tier}')} initial={{ tier: selectedTier }} />
        </Card>
      )}

      <Modal open={createOpen} title="Create plan definition" sub="POST /api/v1/admin/billing/plans" onClose={() => setCreateOpen(false)} wide>
        <EndpointRunner endpoint={byId('POST /api/v1/admin/billing/plans')} defaultOpen />
        <div className="row mt" style={{ justifyContent: 'flex-end' }}>
          <button className="btn" onClick={() => { setCreateOpen(false); plans.reload(); toast('Plan list refreshed', 'ok'); }}>Done</button>
        </div>
      </Modal>
      <p className="small muted">Tip: quotas / overage rates / features_enabled are JSON fields in the create &amp; update forms (see API Explorer → billing schemas).</p>
    </div>
  );
}

/* ---------------- Company billing profiles ---------------- */
function ProfilesTab() {
  const [status, setStatus] = useState('');
  const [planTier, setPlanTier] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const list = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/admin/billing/companies', { query: { limit, offset, status: status || undefined, plan_tier: planTier || undefined } }),
    [status, planTier],
  );
  const rows: any[] = list.items;

  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Company billing profiles" sub="GET /api/v1/admin/billing/companies" action={
          <div className="row">
            <SelectField label="Status" value={status} onChange={setStatus} options={['active', 'suspended', 'cancelled']} placeholder="All" />
            <SelectField label="Plan tier" value={planTier} onChange={setPlanTier} options={PLAN_TIERS} placeholder="All" />
            <button className="btn primary" onClick={() => setCreateOpen(true)}>+ New profile</button>
          </div>
        } />
        {list.loading ? <Loading /> : list.error ? <ErrorBox error={list.error} onRetry={list.reload} /> : (
          <>
            <DataTable rows={rows} columns={['company_id', 'company_name', 'plan_tier', 'is_annual', 'preferred_currency', 'status', 'base_price_usd', 'credit_balance_usd']}
              onRow={(r) => setSelected(r)} />
            <Pagination offset={list.offset} pageSize={list.pageSize} count={list.items.length} onChange={list.setOffset} />
          </>
        )}
      </Card>

      {selected && (
        <Card className="mb">
          <SectionTitle title={`Billing profile · ${fmtCell(selected.company_name)}`} sub={`GET/PATCH /api/v1/admin/billing/companies/${selected.company_id}`} action={<button className="btn sm ghost" onClick={() => setSelected(null)}>Close</button>} />
          <ProfileDetail companyId={selected.company_id} />
        </Card>
      )}

      <Modal open={createOpen} title="Create company billing profile" sub="POST /api/v1/admin/billing/companies" onClose={() => setCreateOpen(false)} wide>
        <EndpointRunner endpoint={byId('POST /api/v1/admin/billing/companies')} defaultOpen />
        <div className="row mt" style={{ justifyContent: 'flex-end' }}>
          <button className="btn" onClick={() => { setCreateOpen(false); list.reload(); }}>Done</button>
        </div>
      </Modal>
    </div>
  );
}

function ProfileDetail({ companyId }: { companyId: string }) {
  const { toast } = useToast();
  const detail = useAsync(() => api.get(`/api/v1/admin/billing/companies/${companyId}`), [companyId]);
  const [planTier, setPlanTier] = useState('');
  const [isAnnual, setIsAnnual] = useState(false);
  const [currency, setCurrency] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      const body: any = {};
      if (planTier) body.plan_tier = planTier;
      body.is_annual = isAnnual;
      if (currency) body.preferred_currency = currency;
      if (status) body.status = status;
      await api.patch(`/api/v1/admin/billing/companies/${companyId}`, body);
      toast('Billing profile updated', 'ok');
      detail.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Update failed', 'error'); } finally { setBusy(false); }
  };

  return (
    <div>
      {detail.loading ? <Loading /> : detail.error ? <ErrorBox error={detail.error} onRetry={detail.reload} /> : detail.data ? <div className="mb"><JsonView data={detail.data} /></div> : null}
      <div className="form-grid">
        <SelectField label="Plan tier" value={planTier} onChange={setPlanTier} options={PLAN_TIERS} placeholder="Keep current" />
        <SelectField label="Preferred currency" value={currency} onChange={setCurrency} options={['USD', 'INR']} placeholder="Keep current" />
        <TextField label="Status" value={status} onChange={setStatus} placeholder="active, suspended…" />
      </div>
      <BoolField label="Annual billing" value={isAnnual} onChange={setIsAnnual} />
      <div className="row mb"><button className="btn primary" disabled={busy} onClick={save}>{busy ? <span className="spinner" /> : 'Save profile changes'}</button></div>
      <p className="small muted">Full-field update (custom quotas, overage rates, tax id, payment terms, auto-charge…) is available in the API Explorer: <span className="mono">PATCH /api/v1/admin/billing/companies/{"{company_id}"}</span>.</p>
    </div>
  );
}

/* ---------------- Invoices ---------------- */
function InvoicesTab() {
  const { toast } = useToast();
  const [companyId, setCompanyId] = useState('');
  const [invStatus, setInvStatus] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const list = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/admin/billing/invoices', { query: { limit, offset, company_id: companyId || undefined, status: invStatus || undefined } }),
    [companyId, invStatus],
  );
  const rows: any[] = list.items;

  const act = async (label: string, fn: () => Promise<any>) => {
    try {
      await fn();
      toast(label, 'ok');
      list.reload();
      if (selected) {
        const fresh: any = await api.get(`/api/v1/admin/billing/invoices/${selected.id}`);
        setSelected(fresh);
      }
    } catch (e) { toast(e instanceof Error ? e.message : 'Action failed', 'error'); }
  };

  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Generate invoice" sub="POST /api/v1/admin/billing/invoices/generate" />
        <EndpointRunner endpoint={byId('POST /api/v1/admin/billing/invoices/generate')} />
      </Card>

      <Card className="mb">
        <SectionTitle title="Invoices" sub="GET /api/v1/admin/billing/invoices — statuses: draft, pending_approval, approved, sent, paid, partially_paid, overdue, cancelled, written_off, rejected" action={
          <div className="row">
            <TextField label="Company ID" mono value={companyId} onChange={setCompanyId} placeholder="filter…" />
            <SelectField label="Status" value={invStatus} onChange={setInvStatus} options={['draft', 'pending_approval', 'approved', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled', 'written_off', 'rejected']} placeholder="All" />
          </div>
        } />
        {list.loading ? <Loading /> : list.error ? <ErrorBox error={list.error} onRetry={list.reload} /> : (
          <>
            <DataTable rows={rows} columns={['invoice_number', 'company_name', 'period_start', 'period_end', 'total_usd', 'total_display', 'status', 'due_at']} onRow={(r) => setSelected(r)} />
            <Pagination offset={list.offset} pageSize={list.pageSize} count={list.items.length} onChange={list.setOffset} />
          </>
        )}
      </Card>

      {selected && (
        <Card>
          <SectionTitle title={`Invoice ${selected.invoice_number || selected.id}`} sub="Full lifecycle actions" action={<button className="btn sm ghost" onClick={() => setSelected(null)}>Close</button>} />
          <div className="mb"><JsonView data={selected} /></div>
          <InvoiceActions invoice={selected} act={act} />
        </Card>
      )}
    </div>
  );
}

function InvoiceActions({ invoice, act }: { invoice: any; act: (label: string, fn: () => Promise<any>) => Promise<void> }) {
  const [action, setAction] = useState('approve');
  const [reason, setReason] = useState('');
  const [partialAmount, setPartialAmount] = useState<any>('');
  const [partialNotes, setPartialNotes] = useState('');
  const [resetReason, setResetReason] = useState('');
  const id = invoice.id;

  return (
    <div>
      <div className="row wrap mb">
        <button className="btn" onClick={() => act('Invoice approved/rejected', () => api.post(`/api/v1/admin/billing/invoices/${id}/approval`, { action, rejection_reason: reason || undefined }))}>
          Approval: {action}
        </button>
        <SelectField label="Approval action" value={action} onChange={setAction} options={['approve', 'reject']} />
        <TextField label="Rejection reason (required to reject)" value={reason} onChange={setReason} />
      </div>
      <div className="row wrap mb">
        <button className="btn" onClick={() => act('Invoice marked sent', () => api.post(`/api/v1/admin/billing/invoices/${id}/send`))}>Mark sent</button>
        <button className="btn primary" onClick={() => act('Invoice marked paid', () => api.post(`/api/v1/admin/billing/invoices/${id}/mark-paid`))}>Mark paid</button>
      </div>
      <div className="form-grid mb">
        <TextField label="Partial payment (USD)" type="number" value={partialAmount} onChange={setPartialAmount} />
        <TextField label="Partial payment notes" value={partialNotes} onChange={setPartialNotes} />
        <TextField label="Reset reason" value={resetReason} onChange={setResetReason} />
      </div>
      <div className="row wrap">
        <button className="btn" disabled={partialAmount === ''} onClick={() => act('Partial payment recorded', () => api.post(`/api/v1/admin/billing/invoices/${id}/partial-payment`, { invoice_id: id, amount_usd: String(partialAmount), notes: partialNotes || undefined }))}>
          Record partial payment
        </button>
        <button className="btn danger" disabled={!resetReason} onClick={() => act('Invoice reset', () => api.post(`/api/v1/admin/billing/invoices/${id}/reset`, { reason: resetReason }))}>
          Reset invoice (reverse payment)
        </button>
      </div>
      <p className="small muted mt">Endpoints: <span className="mono">POST /api/v1/admin/billing/invoices/{"{id}"}/approval|send|mark-paid|partial-payment|reset</span> · detail: <span className="mono">GET /api/v1/admin/billing/invoices/{"{id}"}</span></p>
    </div>
  );
}

/* ---------------- Payments ---------------- */
function PaymentsTab() {
  const [companyId, setCompanyId] = useState('');
  const [payStatus, setPayStatus] = useState('');
  const list = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/admin/billing/payments', { query: { limit, offset, company_id: companyId || undefined, status: payStatus || undefined } }),
    [companyId, payStatus],
  );
  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Record payment" sub="POST /api/v1/admin/billing/payments — allocate across invoice_ids" />
        <EndpointRunner endpoint={byId('POST /api/v1/admin/billing/payments')} />
      </Card>
      <Card>
        <SectionTitle title="Payments" sub="GET /api/v1/admin/billing/payments" action={
          <div className="row">
            <TextField label="Company ID" mono value={companyId} onChange={setCompanyId} placeholder="filter…" />
            <SelectField label="Status" value={payStatus} onChange={setPayStatus} options={['pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded', 'partially_paid']} placeholder="All" />
          </div>
        } />
        {list.loading ? <Loading /> : list.error ? <ErrorBox error={list.error} onRetry={list.reload} /> : (
          <>
            <DataTable rows={list.items} columns={['payment_number', 'company_id', 'amount_usd', 'amount_display', 'status', 'method', 'transaction_id', 'initiated_at']} />
            <Pagination offset={list.offset} pageSize={list.pageSize} count={list.items.length} onChange={list.setOffset} />
          </>
        )}
      </Card>
    </div>
  );
}

/* ---------------- Pricing rules / FX / credits ---------------- */
function RulesTab() {
  const [companyId, setCompanyId] = useState('');
  const rules = useAsync(
    async () => (companyId ? api.get('/api/v1/admin/billing/pricing-rules', { query: { company_id: companyId } }) : null),
    [companyId],
  );
  const rates = useAsync(() => api.get('/api/v1/admin/billing/conversion-rates'), []);
  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Pricing rules" sub="Per-company overrides: POST /api/v1/admin/billing/pricing-rules · GET …?company_id=" />
        <TextField label="Company ID (to list rules)" mono value={companyId} onChange={setCompanyId} placeholder="company uuid" />
        {companyId && (rules.loading ? <Loading /> : rules.error ? <ErrorBox error={rules.error} onRetry={rules.reload} /> : rules.data ? <div className="mb"><DataTable rows={Array.isArray(rules.data) ? rules.data : []} /></div> : null)}
        <EndpointRunner endpoint={byId('POST /api/v1/admin/billing/pricing-rules')} initial={{ company_id: companyId || undefined }} />
      </Card>

      <Card className="mb">
        <SectionTitle title="Conversion rates (USD ↔ INR)" sub="GET/POST /api/v1/admin/billing/conversion-rates" />
        {rates.loading ? <Loading /> : rates.error ? <ErrorBox error={rates.error} onRetry={rates.reload} /> : rates.data ? <div className="mb"><JsonView data={rates.data} /></div> : null}
        <EndpointRunner endpoint={byId('POST /api/v1/admin/billing/conversion-rates')} />
      </Card>

      <Card>
        <SectionTitle title="Apply credit" sub="POST /api/v1/admin/billing/credits/apply" />
        <EndpointRunner endpoint={byId('POST /api/v1/admin/billing/credits/apply')} />
      </Card>
    </div>
  );
}

/* ---------------- Usage metrics & billing audit ---------------- */
function MetricsTab() {
  const metrics = useAsync(() => api.get('/api/v1/admin/billing/usage-metrics'), []);
  const [targetType, setTargetType] = useState('');
  const [targetId, setTargetId] = useState('');
  const [actorKeyId, setActorKeyId] = useState('');
  const audit = useAsync(
    () => api.get('/api/v1/admin/billing/audit-log', { query: { target_type: targetType || undefined, target_id: targetId || undefined, actor_key_id: actorKeyId || undefined, limit: 100 } }),
    [targetType, targetId, actorKeyId],
  );
  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Billable usage metrics" sub="GET /api/v1/admin/billing/usage-metrics — the metric catalogue quotas/pricing are built on" />
        {metrics.loading ? <Loading /> : metrics.error ? <ErrorBox error={metrics.error} onRetry={metrics.reload} /> : metrics.data ? <DataTable rows={Array.isArray(metrics.data) ? metrics.data : []} /> : null}
      </Card>
      <Card>
        <SectionTitle title="Billing audit log" sub="GET /api/v1/admin/billing/audit-log" action={
          <div className="row">
            <TextField label="Target type" value={targetType} onChange={setTargetType} placeholder="invoice, payment…" />
            <TextField label="Target ID" mono value={targetId} onChange={setTargetId} />
            <TextField label="Actor key ID" mono value={actorKeyId} onChange={setActorKeyId} />
          </div>
        } />
        {audit.loading ? <Loading /> : audit.error ? <ErrorBox error={audit.error} onRetry={audit.reload} /> : audit.data ? <JsonView data={audit.data} /> : null}
      </Card>
    </div>
  );
}
