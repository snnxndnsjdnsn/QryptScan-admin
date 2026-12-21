import { useState } from 'react';
import { api } from '../api/client';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, JsonView,
  TextField, SelectField, Tabs, EndpointRunner, useAsync, usePagedList, useToast, Pagination,
} from '../components/ui';
import { Bars, toBars } from '../components/charts';
import { endpointById } from '../api/endpoints';

const byId = (id: string) => endpointById(id)!;
const INVOICE_STATUSES = ['draft', 'pending_approval', 'approved', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled', 'written_off', 'rejected'];
const PAYMENT_STATUSES = ['pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded', 'partially_paid'];

export default function BillingCompanyPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('summary');
  const [invStatus, setInvStatus] = useState('');
  const [payStatus, setPayStatus] = useState('');
  const [days, setDays] = useState(30);
  const [metric, setMetric] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [devId, setDevId] = useState('');
  const [currency, setCurrency] = useState('USD');

  const profile = useAsync(() => api.get('/api/v1/company/billing/profile'), []);
  const summary = useAsync(() => api.get('/api/v1/company/billing/summary'), []);
  const usage = useAsync(() => api.get('/api/v1/company/billing/usage'), []);
  const history = useAsync(() => api.get('/api/v1/company/billing/usage/history', { query: { days, metric: metric || undefined } }), [days, metric]);
  const devUsage = useAsync(() => api.get('/api/v1/company/billing/developers/usage', { query: { days } }), [days]);
  const devOne = useAsync(
    async () => (devId ? api.get(`/api/v1/company/billing/developers/${devId}/usage`, { query: { days } }) : null),
    [devId, days],
  );
  const invoices = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/company/billing/invoices', { query: { limit, offset, status: invStatus || undefined } }),
    [invStatus],
  );
  const payments = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/company/billing/payments', { query: { limit, offset, status: payStatus || undefined } }),
    [payStatus],
  );
  const plan = useAsync(() => api.get('/api/v1/company/billing/plan'), []);
  const plans = useAsync(() => api.get('/api/v1/company/billing/available-plans'), []);
  const legacy = useAsync(() => api.get('/api/v1/companies/billing'), []);

  const switchCurrency = async () => {
    try {
      await api.patch('/api/v1/company/billing/profile/currency', { preferred_currency: currency });
      toast(`Display currency set to ${currency}`, 'ok');
      profile.reload();
      summary.reload();
    } catch (e) { toast(e instanceof Error ? e.message : 'Currency switch failed', 'error'); }
  };

  const openInvoice = async (row: any) => {
    try {
      const fresh: any = await api.get(`/api/v1/company/billing/invoices/${row.id}`);
      setSelectedInvoice(fresh);
    } catch (e) { toast(e instanceof Error ? e.message : 'Failed to load invoice', 'error'); }
  };

  return (
    <div>
      <PageHeader title="Company billing" sub="Your plan, metered usage with pricing, per-developer cost breakdown and invoices (read-only — Super Admin owns the invoice lifecycle). As Super Admin, set the Acting company first; calls carry ?company_id= automatically." />
      <Tabs tabs={[
        { id: 'summary', label: 'Summary & plan' },
        { id: 'usage', label: 'Usage' },
        { id: 'developers', label: 'Developer usage' },
        { id: 'invoices', label: 'Invoices' },
        { id: 'payments', label: 'Payments' },
      ]} active={tab} onChange={setTab} />

      {tab === 'summary' && (
        <div>
          <div className="grid cols-2 mb">
            <Card>
              <SectionTitle title="Billing summary" sub="GET /api/v1/company/billing/summary" />
              {summary.loading ? <Loading /> : summary.error ? <ErrorBox error={summary.error} onRetry={summary.reload} /> : summary.data ? <JsonView data={summary.data} /> : null}
            </Card>
            <Card>
              <SectionTitle title="Billing profile" sub="GET /api/v1/company/billing/profile" />
              {profile.loading ? <Loading /> : profile.error ? <ErrorBox error={profile.error} onRetry={profile.reload} /> : profile.data ? <div className="mb"><JsonView data={profile.data} /></div> : null}
              <div className="row">
                <SelectField label="Display currency" value={currency} onChange={setCurrency} options={['USD', 'INR']} />
                <button className="btn primary" onClick={switchCurrency}>Switch currency</button>
              </div>
              <p className="small muted">PATCH /api/v1/company/billing/profile/currency</p>
            </Card>
          </div>
          <div className="grid cols-2 mb">
            <Card>
              <SectionTitle title="Current plan" sub="GET /api/v1/company/billing/plan" />
              {plan.loading ? <Loading /> : plan.data ? <JsonView data={plan.data} /> : <div className="muted">No data</div>}
            </Card>
            <Card>
              <SectionTitle title="Available plans (upgrade)" sub="GET /api/v1/company/billing/available-plans" />
              {plans.loading ? <Loading /> : plans.data ? <JsonView data={plans.data} /> : <div className="muted">No data</div>}
            </Card>
          </div>
          <Card>
            <SectionTitle title="Legacy company billing aggregate" sub="GET /api/v1/companies/billing" />
            {legacy.loading ? <Loading /> : legacy.data ? <JsonView data={legacy.data} /> : <div className="muted">No data</div>}
          </Card>
        </div>
      )}

      {tab === 'usage' && (
        <div>
          <div className="row mb">
            {[7, 30, 90].map((d) => <button key={d} className={`btn sm ${days === d ? 'primary' : ''}`} onClick={() => setDays(d)}>{d} days</button>)}
            <TextField label="Metric filter (history)" value={metric} onChange={setMetric} placeholder="e.g. scan.source — blank = all" />
          </div>
          <div className="grid cols-2 mb">
            <Card>
              <SectionTitle title="Current period usage" sub="GET /api/v1/company/billing/usage" />
              {usage.loading ? <Loading /> : usage.error ? <ErrorBox error={usage.error} onRetry={usage.reload} /> : usage.data ? <><Bars data={toBars((usage.data as any).usage ?? usage.data)} /><div className="mt"><JsonView data={usage.data} /></div></> : null}
            </Card>
            <Card>
              <SectionTitle title="Usage history" sub={`GET /api/v1/company/billing/usage/history?days=${days}`} />
              {history.loading ? <Loading /> : history.error ? <ErrorBox error={history.error} onRetry={history.reload} /> : history.data ? <JsonView data={history.data} /> : null}
            </Card>
          </div>
        </div>
      )}

      {tab === 'developers' && (
        <div>
          <div className="row mb">
            {[7, 30, 90].map((d) => <button key={d} className={`btn sm ${days === d ? 'primary' : ''}`} onClick={() => setDays(d)}>{d} days</button>)}
          </div>
          <Card className="mb">
            <SectionTitle title="All developers' usage with pricing" sub="GET /api/v1/company/billing/developers/usage" />
            {devUsage.loading ? <Loading /> : devUsage.error ? <ErrorBox error={devUsage.error} onRetry={devUsage.reload} /> : devUsage.data ? <DataTable rows={Array.isArray(devUsage.data) ? devUsage.data : ((devUsage.data as any).developers ?? [])} columns={['developer_id', 'developer_email', 'developer_name', 'total_cost_usd', 'total_cost_display', 'currency']} /> : null}
          </Card>
          <Card>
            <SectionTitle title="One developer's usage with pricing" sub="GET /api/v1/company/billing/developers/{developer_id}/usage" />
            <TextField label="Developer ID" mono value={devId} onChange={setDevId} placeholder="developer uuid" />
            {devId && (devOne.loading ? <Loading /> : devOne.error ? <ErrorBox error={devOne.error} onRetry={devOne.reload} /> : devOne.data ? <JsonView data={devOne.data} /> : null)}
          </Card>
        </div>
      )}

      {tab === 'invoices' && (
        <Card>
          <SectionTitle title="My invoices" sub="GET /api/v1/company/billing/invoices" action={
            <SelectField label="Status" value={invStatus} onChange={setInvStatus} options={INVOICE_STATUSES} placeholder="All" />
          } />
          {invoices.loading ? <Loading /> : invoices.error ? <ErrorBox error={invoices.error} onRetry={invoices.reload} /> : (
            <>
              <DataTable rows={invoices.items} columns={['invoice_number', 'period_start', 'period_end', 'total_usd', 'total_display', 'status', 'due_at']} onRow={openInvoice} />
              <Pagination offset={invoices.offset} pageSize={invoices.pageSize} count={invoices.items.length} onChange={invoices.setOffset} />
            </>
          )}
          {selectedInvoice && (
            <div className="mt">
              <SectionTitle title={`Invoice ${selectedInvoice.invoice_number || ''}`} sub={`GET /api/v1/company/billing/invoices/${selectedInvoice.id}`} action={<button className="btn sm ghost" onClick={() => setSelectedInvoice(null)}>Close</button>} />
              <JsonView data={selectedInvoice} />
            </div>
          )}
        </Card>
      )}

      {tab === 'payments' && (
        <Card>
          <SectionTitle title="My payments" sub="GET /api/v1/company/billing/payments" action={
            <SelectField label="Status" value={payStatus} onChange={setPayStatus} options={PAYMENT_STATUSES} placeholder="All" />
          } />
          {payments.loading ? <Loading /> : payments.error ? <ErrorBox error={payments.error} onRetry={payments.reload} /> : (
            <>
              <DataTable rows={payments.items} columns={['payment_number', 'amount_usd', 'amount_display', 'status', 'method', 'transaction_id', 'completed_at']} />
              <Pagination offset={payments.offset} pageSize={payments.pageSize} count={payments.items.length} onChange={payments.setOffset} />
            </>
          )}
        </Card>
      )}

      <details className="mt">
        <summary className="small muted" style={{ cursor: 'pointer' }}>Raw endpoint forms (same endpoints, schema-driven)</summary>
        <div className="mt">
          <EndpointRunner endpoint={byId('GET /api/v1/company/billing/summary')} />
          <EndpointRunner endpoint={byId('PATCH /api/v1/company/billing/profile/currency')} />
        </div>
      </details>
    </div>
  );
}
