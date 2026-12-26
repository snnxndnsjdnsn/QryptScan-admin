import { useState } from 'react';
import { api } from '../api/client';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, JsonView,
  TextField, SelectField, Tabs, EndpointRunner, useAsync, usePagedList, useToast, Pagination,
} from '../components/ui';
import { Bars, HorizontalBars, DonutChart, Meter, Sparkline, toBars, toSeries, toLabels } from '../components/charts';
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
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [devId, setDevId] = useState('');
  const [currency, setCurrency] = useState('USD');

  const profile = useAsync(() => api.get('/api/v1/company/billing/profile'), []);
  const summary = useAsync(() => api.get('/api/v1/company/billing/summary'), []);
  const usage = useAsync(() => api.get('/api/v1/company/billing/usage'), []);
  const history = useAsync(() => api.get('/api/v1/company/billing/usage/history', { query: { days } }), [days]);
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
      <PageHeader title="Company billing" />
      <Tabs tabs={[
        { id: 'summary', label: 'Summary & plan' },
        { id: 'usage', label: 'Usage' },
        { id: 'developers', label: 'Developer usage' },
        { id: 'invoices', label: 'Invoices' },
        { id: 'payments', label: 'Payments' },
      ]} active={tab} onChange={setTab} />

      {tab === 'summary' && (
        <div>
          <div className="grid mb">
            {summary.data && (summary.data as any).usage && (
              <Card>
                <SectionTitle title="Quota & usage visualization" sub="Current period consumption vs included plan limits" />
                {Object.entries((summary.data as any).usage as Record<string, any>).map(([k, v]) => {
                  const used = Number(v?.used ?? 0);
                  const inc = Number(v?.included ?? 0);
                  return (
                    <Meter
                      key={k}
                      label={k.replace(/_/g, ' ')}
                      pct={inc > 0 ? (used / inc) * 100 : 0}
                      display={`${used.toLocaleString()} / ${inc.toLocaleString()}`}
                    />
                  );
                })}
              </Card>
            )}
            <Card>
              <SectionTitle title="Billing summary" sub="Current billing period, usage & invoice totals" />
              {summary.loading ? <Loading /> : summary.error ? <ErrorBox error={summary.error} onRetry={summary.reload} /> : summary.data ? <JsonView data={summary.data} /> : null}
            </Card>
            <Card>
              <SectionTitle title="Billing profile" sub="Tax info, billing contact & display currency" />
              {profile.loading ? <Loading /> : profile.error ? <ErrorBox error={profile.error} onRetry={profile.reload} /> : profile.data ? <div className="mb"><JsonView data={profile.data} /></div> : null}
              <div className="row" style={{ alignItems: 'flex-end', gap: 10 }}>
                <SelectField label="Display currency" value={currency} onChange={setCurrency} options={['USD', 'INR']} />
                <button className="btn primary" onClick={switchCurrency}>Switch currency</button>
              </div>
            </Card>
          </div>
          <Card className="mb">
            <SectionTitle title="Current plan" sub="Active subscription &amp; entitlements" />
            {plan.loading ? <Loading /> : plan.data ? <JsonView data={plan.data} /> : <div className="muted">No data</div>}
          </Card>
          <Card className="mb">
            <SectionTitle title="Available plans (upgrade)" sub="Compare enterprise &amp; platform tiers" />
            {plans.loading ? <Loading /> : (() => {
              const raw = plans.data as any;
              const list: any[] = Array.isArray(raw) ? raw : Array.isArray(raw?.plans) ? raw.plans : [];
              if (!list.length) return <div className="muted">No upgrade plans available</div>;
              return (
                <div className="grid">
                  {list.map((p: any, idx: number) => {
                    const feats: string[] = Array.isArray(p.key_features || p.features_enabled) ? (p.key_features || p.features_enabled) : [];
                    return (
                      <div key={p.tier || idx} style={{ padding: 14, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                        <div className="row spread mb">
                          <div>
                            <span className={`badge ${p.tier === 'platform' ? 'purple' : 'primary'}`}>{p.tier || 'plan'}</span>
                            <strong style={{ marginLeft: 8, fontSize: 15 }}>{p.name || p.tier}</strong>
                          </div>
                          <strong style={{ fontSize: 17, color: '#00d3f2' }}>${Number(p.base_price_usd ?? 0).toLocaleString()}/yr</strong>
                        </div>
                        <p className="small muted" style={{ margin: '0 0 10px' }}>{p.description || '—'}</p>
                        {p.annual_discount_pct > 0 && (
                          <div className="small mb"><span className="badge ok">{p.annual_discount_pct}% annual discount</span></div>
                        )}
                        <div className="row wrap" style={{ gap: 5 }}>
                          {feats.map((f) => <span key={f} className="badge">{f}</span>)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </Card>
          <Card>
            <SectionTitle title="Legacy company billing aggregate" sub="Aggregated company billing overview" />
            {legacy.loading ? <Loading /> : legacy.data ? <JsonView data={legacy.data} /> : <div className="muted">No data</div>}
          </Card>
        </div>
      )}

      {tab === 'usage' && (
        <div>
          <div className="row mb">
            {[7, 30, 90].map((d) => <button key={d} className={`btn sm ${days === d ? 'primary' : ''}`} onClick={() => setDays(d)}>{d} days</button>)}
          </div>
          <div className="grid mb">
            <Card>
              <SectionTitle title="Current period usage" sub="Live metered consumption for the active cycle" />
              {usage.loading ? <Loading /> : usage.error ? <ErrorBox error={usage.error} onRetry={usage.reload} /> : usage.data ? <><Bars data={toBars((usage.data as any).usage ?? usage.data)} /><div className="mt"><JsonView data={usage.data} /></div></> : null}
            </Card>
            <Card>
              <SectionTitle title="Usage history" sub={`Historical usage over the last ${days} days`} />
              {history.loading ? <Loading /> : history.error ? <ErrorBox error={history.error} onRetry={history.reload} /> : history.data ? (
                <>
                  <div className="mb"><Sparkline values={toSeries(history.data)} labels={toLabels(history.data)} /></div>
                  <JsonView data={history.data} />
                </>
              ) : null}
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
            <SectionTitle title="All developers' usage with pricing" sub="Cost breakdown across every developer" />
            {devUsage.loading ? <Loading /> : devUsage.error ? <ErrorBox error={devUsage.error} onRetry={devUsage.reload} /> : devUsage.data ? (() => {
              const rows = Array.isArray(devUsage.data) ? devUsage.data : ((devUsage.data as any).developers ?? []);
              const bars = rows.map((r: any) => ({
                label: r.developer_name || r.developer_email || String(r.developer_id || '').slice(0, 8),
                value: Number(r.total_cost_usd ?? r.total_requests ?? 0),
                sub: r.total_cost_display ? String(r.total_cost_display) : undefined,
              }));
              return (
                <>
                  {bars.length > 0 && <div className="mb"><HorizontalBars data={bars} /></div>}
                  <DataTable rows={rows} columns={['developer_id', 'developer_email', 'developer_name', 'total_cost_usd', 'total_cost_display', 'currency']} />
                </>
              );
            })() : null}
          </Card>
          <Card>
            <SectionTitle title="One developer's usage with pricing" sub="Detailed cost breakdown for a single developer" />
            <TextField label="Developer ID" mono value={devId} onChange={setDevId} placeholder="developer uuid" />
            {devId && (devOne.loading ? <Loading /> : devOne.error ? <ErrorBox error={devOne.error} onRetry={devOne.reload} /> : devOne.data ? <JsonView data={devOne.data} /> : null)}
          </Card>
        </div>
      )}

      {tab === 'invoices' && (
        <Card>
          <SectionTitle title="My invoices" sub="Company invoice history & statuses" action={
            <SelectField label="Status" value={invStatus} onChange={setInvStatus} options={INVOICE_STATUSES} placeholder="All" />
          } />
          {invoices.loading ? <Loading /> : invoices.error ? <ErrorBox error={invoices.error} onRetry={invoices.reload} /> : (
            <>
              {invoices.items.length > 0 && (() => {
                const counts: Record<string, number> = {};
                for (const inv of invoices.items) counts[inv.status || 'unknown'] = (counts[inv.status || 'unknown'] || 0) + 1;
                return (
                  <div className="mb">
                    <DonutChart slices={Object.entries(counts).map(([label, value]) => ({ label, value }))} centerLabel={String(invoices.items.length)} centerSub="invoices" />
                  </div>
                );
              })()}
              <DataTable rows={invoices.items} columns={['invoice_number', 'period_start', 'period_end', 'total_usd', 'total_display', 'status', 'due_at']} onRow={openInvoice} />
              <Pagination offset={invoices.offset} pageSize={invoices.pageSize} count={invoices.items.length} onChange={invoices.setOffset} />
            </>
          )}
          {selectedInvoice && (
            <div className="mt">
              <SectionTitle title={`Invoice ${selectedInvoice.invoice_number || ''}`} sub="Line items, totals & payment status" action={<button className="btn sm ghost" onClick={() => setSelectedInvoice(null)}>Close</button>} />
              <JsonView data={selectedInvoice} />
            </div>
          )}
        </Card>
      )}

      {tab === 'payments' && (
        <Card>
          <SectionTitle title="My payments" sub="Recorded payments & transaction references" action={
            <SelectField label="Status" value={payStatus} onChange={setPayStatus} options={PAYMENT_STATUSES} placeholder="All" />
          } />
          {payments.loading ? <Loading /> : payments.error ? <ErrorBox error={payments.error} onRetry={payments.reload} /> : (
            <>
              {payments.items.length > 0 && (() => {
                const counts: Record<string, number> = {};
                for (const p of payments.items) counts[p.status || 'unknown'] = (counts[p.status || 'unknown'] || 0) + 1;
                return (
                  <div className="mb">
                    <DonutChart slices={Object.entries(counts).map(([label, value]) => ({ label, value }))} centerLabel={String(payments.items.length)} centerSub="payments" />
                  </div>
                );
              })()}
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
