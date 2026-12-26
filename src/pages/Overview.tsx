import { useState } from 'react';
import { useAuth } from '../auth/session';
import { api } from '../api/client';
import {
  Card, StatCard, SectionTitle, Loading, ErrorBox, JsonView, PageHeader,
  useAsync, fmtCell,
} from '../components/ui';
import { Bars, HorizontalBars, DonutChart, Sparkline, Meter, toBars, toSeries, toLabels } from '../components/charts';

function extractStats(obj: any): { label: string; value: any }[] {
  if (!obj || typeof obj !== 'object') return [];
  const out: { label: string; value: any }[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') {
      if (out.length < 10) out.push({ label: k.replace(/_/g, ' '), value: v });
    }
  }
  return out;
}

function StatsGrid({ data }: { data: any }) {
  const stats = extractStats(data);
  if (!stats.length) return null;
  return (
    <div className="grid cols-4 mb">
      {stats.map((s) => <StatCard key={s.label} label={s.label} value={fmtCell(s.value)} />)}
    </div>
  );
}

function Panel({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <Card>
      <SectionTitle title={title} sub={sub} />
      {children}
    </Card>
  );
}

function SuperOverview() {
  const [days, setDays] = useState(30);
  const global = useAsync(() => api.get('/api/v1/admin/analytics/global'), []);
  const companies = useAsync(() => api.get('/api/v1/admin/analytics/companies', { query: { limit: 50 } }), []);
  const companyList = useAsync(() => api.get('/api/v1/admin/companies', { query: { limit: 12 } }), []);
  const usage = useAsync(() => api.get('/api/v1/admin/analytics/usage', { query: { days } }), [days]);
  const billing = useAsync(() => api.get('/api/v1/admin/analytics/billing'), []);
  const health = useAsync(() => api.get('/api/v1/health', { unauthenticated: true, noTenant: true }), []);
  const resources = useAsync(() => api.get('/api/v1/system/resources'), []);
  const models = useAsync(() => api.get('/api/v1/models/status'), []);

  const g = (global.data || {}) as any;
  const b = (billing.data || {}) as any;
  const h = (health.data || {}) as any;
  const r = (resources.data || {}) as any;
  const m = (models.data || {}) as any;
  const rows: any[] = Array.isArray(companyList.data) ? companyList.data : [];

  const totalModels = Number(m.count ?? m.total ?? 29);
  const wiredModels = Number(m.wired ?? m.loaded ?? totalModels);
  const wiredPct = totalModels > 0 ? Math.round((wiredModels / totalModels) * 100) : 0;

  const go = (hash: string) => {
    window.location.hash = `#/${hash}`;
  };

  return (
    <div>
      <PageHeader
        title="Platform Command Center"
        sub="Super Admin executive overview — companies, API keys, billing, 29-model engine & IBM QPU hardware."
      />
      <div className="row wrap mb" style={{ gap: 8 }}>
        <button className="btn primary sm" onClick={() => go('companies')}>+ Companies</button>
        <button className="btn sm" onClick={() => go('billing-platform')}>Billing</button>
        <button className="btn sm" onClick={() => go('quantum-hardware')}>IBM QPU</button>
        <button className="btn sm" onClick={() => go('keys-audit')}>Keys &amp; Audit</button>
        <button className="btn sm" onClick={() => go('models')}>Models (29)</button>
        <button className="btn sm" onClick={() => { global.reload(); companies.reload(); companyList.reload(); usage.reload(); billing.reload(); health.reload(); resources.reload(); models.reload(); }}>Refresh</button>
      </div>
      <ErrorBox error={global.error || companies.error || usage.error} onRetry={() => { global.reload(); companies.reload(); usage.reload(); billing.reload(); }} />

      {(global.loading || companies.loading) && <Loading />}
      <div className="grid cols-4 mb">
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('companies')} title="Manage Companies">
          <div className="stat-label">Total Companies ↗</div>
          <div className="stat-value">{fmtCell(g.total_companies ?? rows.length)}</div>
          <div className="stat-sub">{g.active_companies !== undefined ? `${g.active_companies} active tenants` : 'Click to manage'}</div>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('companies')} title="View Developers">
          <div className="stat-label">Total Developers ↗</div>
          <div className="stat-value" style={{ color: '#00d3f2' }}>{fmtCell(g.total_developers ?? 0)}</div>
          <div className="stat-sub">{g.active_developers !== undefined ? `${g.active_developers} active seats` : 'Across all tenants'}</div>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('keys-audit')} title="Keys & Audit Log">
          <div className="stat-label">Issued PQC Keys ↗</div>
          <div className="stat-value" style={{ color: '#dab2ff' }}>{fmtCell(g.total_keys ?? 0)}</div>
          <div className="stat-sub">ML-DSA signed API keys</div>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('billing-platform')} title="Platform Billing">
          <div className="stat-label">Requests Today ↗</div>
          <div className="stat-value" style={{ color: '#86efac' }}>{fmtCell(g.requests_today ?? 0)}</div>
          <div className="stat-sub">{g.tokens_this_month !== undefined ? `${g.tokens_this_month} tokens this month` : 'Gateway traffic'}</div>
        </div>
      </div>

      <div className="grid mb">
        <Panel title="Usage Trend" sub={`Platform API requests over the last ${days} days`}>
          <div className="row mb">
            {[7, 30, 90, 365].map((d) => (
              <button key={d} className={`btn sm ${days === d ? 'primary' : ''}`} onClick={() => setDays(d)}>{d}d</button>
            ))}
          </div>
          {usage.loading ? <Loading /> : <Sparkline values={toSeries(usage.data)} />}
        </Panel>
        <Panel title="Top Companies by Usage" sub="Live tenant API activity">
          {companies.loading ? <Loading /> : <Bars data={toBars(g.top_companies_by_usage ?? companies.data)} />}
        </Panel>
      </div>

      <div className="grid cols-3 mb">
        <Panel title="Platform Billing" sub="Revenue & invoice summary">
          {billing.loading ? <Loading /> : billing.error ? <ErrorBox error={billing.error} onRetry={billing.reload} /> : b ? (
            <div>
              <div className="row spread mb">
                <span className="muted small">Total Billed</span>
                <strong style={{ fontSize: 18, color: '#00d3f2' }}>${fmtCell(b.total_billed_usd ?? b.total_revenue_usd ?? b.total_usd ?? 0)}</strong>
              </div>
              <div className="row spread mb">
                <span className="muted small">Paid / Collected</span>
                <span className="badge ok">${fmtCell(b.paid_usd ?? b.collected_usd ?? 0)}</span>
              </div>
              <div className="row spread mb">
                <span className="muted small">Pending / Open</span>
                <span className="badge warn">${fmtCell(b.pending_usd ?? b.outstanding_usd ?? 0)}</span>
              </div>
              <button className="btn sm mt" style={{ width: '100%' }} onClick={() => go('billing-platform')}>Open Billing Console →</button>
            </div>
          ) : <div className="muted">No billing data</div>}
        </Panel>

        <Panel title="Gateway & System Resources" sub="Live Docker host & GPU/RAM telemetry">
          {resources.loading || health.loading ? <Loading /> : (
            <div>
              <div className="row wrap mb">
                <span className="badge ok">{String(h.gateway || 'healthy')}</span>
                <span className="badge info">{String(h.mode || 'production')}</span>
              </div>
              <Meter label="VRAM" pct={r.vram_percent ?? 0} display={`${r.vram_used_gb ?? '—'} / ${r.vram_total_gb ?? '—'} GB`} />
              <Meter label="RAM" pct={r.ram_percent ?? 0} display={`${r.ram_used_gb ?? '—'} / ${r.ram_total_gb ?? '—'} GB`} />
              <div className="small muted mt">{r.gpu_name ? `${r.gpu_name} · ` : ''}Active model: <code>{r.active_model ?? 'auto'}</code></div>
            </div>
          )}
        </Panel>

        <Panel title="29-Model ECDAT Engine" sub="Wired AI & cryptographic models">
          {models.loading ? <Loading /> : (
            <div>
              <div className="row wrap mb">
                <span className="badge primary">{totalModels} Total Models</span>
                <span className="badge ok">{wiredModels} Wired</span>
              </div>
              <Meter label="Engine Readiness" pct={wiredPct} display={`${wiredModels}/${totalModels} active`} />
              <div className="row wrap mt">
                <button className="btn sm" onClick={() => go('models')}>Inspect Models</button>
                <button className="btn sm" onClick={() => go('quantum-hardware')}>IBM QPU Gate</button>
              </div>
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Active Companies" sub="Click any tenant to manage keys, plans, and hardware access">
        {companyList.loading ? <Loading /> : rows.length === 0 ? (
          <div className="empty">No companies created yet. <button className="btn primary sm" onClick={() => go('companies')}>Create Company</button></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Company</th><th>Plan</th><th>Status</th><th>Billing Email</th><th>Created</th><th>Action</th></tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.display_name || c.name}</strong><div className="small muted mono">{String(c.id).slice(0, 14)}…</div></td>
                    <td><span className={`badge ${c.plan === 'enterprise' ? 'purple' : 'primary'}`}>{c.plan || 'standard'}</span></td>
                    <td><span className={`badge ${c.status === 'active' ? 'ok' : 'warn'}`}>{c.status || 'active'}</span></td>
                    <td className="muted">{c.billing_email || '—'}</td>
                    <td className="muted small">{c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}</td>
                    <td><button className="btn sm" onClick={() => go('companies')}>Manage →</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

function CompanyOverview() {
  const [days, setDays] = useState(30);
  const dash = useAsync(() => api.get('/api/v1/companies/dashboard'), []);
  const overview = useAsync(() => api.get('/api/v1/companies/analytics/overview'), []);
  const trends = useAsync(() => api.get('/api/v1/companies/analytics/usage-trends', { query: { days } }), [days]);
  const devs = useAsync(() => api.get('/api/v1/companies/analytics/developers', { query: { limit: 50 } }), []);
  const features = useAsync(() => api.get('/api/v1/companies/analytics/features'), []);
  const billing = useAsync(() => api.get('/api/v1/companies/billing'), []);
  const billingSummary = useAsync(() => api.get('/api/v1/company/billing/summary'), []);
  const recentScans = useAsync(() => api.get('/api/v1/scans', { query: { limit: 50 } }), []);
  const bugfixes = useAsync(() => api.get('/api/v1/companies/analytics/bug-fixes', { query: { limit: 100 } }), []);

  const go = (hash: string) => {
    window.location.hash = `#/${hash}`;
  };

  const d = (dash.data || overview.data || {}) as any;
  const b = (billing.data || {}) as any;
  const err = dash.error || overview.error || trends.error;

  const scanList: any[] = Array.isArray(recentScans.data) ? recentScans.data : ((recentScans.data as any)?.scans ?? (recentScans.data as any)?.items ?? []);
  const riskCounts: Record<string, number> = {};
  for (const s of scanList) {
    const r = String(s.quantum_risk || 'NONE').toUpperCase();
    riskCounts[r] = (riskCounts[r] || 0) + 1;
  }
  const riskSlices = [
    { label: 'Critical', value: riskCounts.CRITICAL || 0, color: '#ef4444' },
    { label: 'High', value: riskCounts.HIGH || 0, color: '#f59e0b' },
    { label: 'Medium', value: riskCounts.MEDIUM || 0, color: '#615fff' },
    { label: 'Low', value: riskCounts.LOW || 0, color: '#00b8db' },
    { label: 'None / Safe', value: (riskCounts.NONE || 0) + (riskCounts.SAFE || 0), color: '#22c55e' },
  ];

  const trendSeries = toSeries(trends.data);
  const trendLabels = toLabels(trends.data);
  const scanSeries = scanList.slice(0, 20).reverse().map((s) => Number(s.total_findings ?? 0));
  const scanLabels = scanList.slice(0, 20).reverse().map((s) => String(s.created_at || s.target_name || '').slice(0, 10));

  const featureBars = toBars(features.data);
  const usageMap = ((billingSummary.data as any)?.usage || {}) as Record<string, any>;
  const usageBars = Object.entries(usageMap).map(([k, v]) => ({
    label: k.replace(/_/g, ' '),
    value: Number(v?.used ?? 0),
    sub: v?.included ? `/ ${Number(v.included).toLocaleString()}` : undefined,
  }));
  const devBars = toBars(devs.data);
  return (
    <div>
      <PageHeader title="Company Command Center" sub="Manage your developers, API keys, PQC scans, migrations, and billing." />
      <div className="row wrap mb" style={{ gap: 8 }}>
        <button className="btn primary sm" onClick={() => go('developers')}>+ Developers</button>
        <button className="btn sm" onClick={() => go('billing-company')}>Billing</button>
        <button className="btn sm" onClick={() => go('migrations')}>Migrations</button>
        <button className="btn sm" onClick={() => go('scans')}>Scans</button>
        <button className="btn sm" onClick={() => go('toolkit/redteam-security')}>Red Team</button>
        <button className="btn sm" onClick={() => { dash.reload(); overview.reload(); trends.reload(); billing.reload(); billingSummary.reload(); recentScans.reload(); features.reload(); devs.reload(); bugfixes.reload(); }}>Refresh</button>
      </div>
      <ErrorBox error={err} onRetry={() => { dash.reload(); overview.reload(); trends.reload(); }} />
      {(dash.loading || overview.loading) && <Loading />}

      <div className="grid cols-4 mb">
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('developers')} title="Manage Developers">
          <div className="stat-label">Developers ↗</div>
          <div className="stat-value">{fmtCell(d.total_developers ?? 0)}</div>
          <div className="stat-sub">{d.active_developers ?? 0} active seats</div>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('scans')} title="View Scans">
          <div className="stat-label">Requests Today ↗</div>
          <div className="stat-value" style={{ color: '#00d3f2' }}>{fmtCell(d.total_requests_today ?? 0)}</div>
          <div className="stat-sub">{d.company_id ? `Company ${String(d.company_id).slice(0, 8)}…` : 'Live API traffic'}</div>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('billing-company')} title="Token Usage">
          <div className="stat-label">Tokens This Month ↗</div>
          <div className="stat-value" style={{ color: '#dab2ff' }}>{Number(d.total_tokens_this_month ?? 0).toLocaleString()}</div>
          <div className="stat-sub">Monthly LLM &amp; audit usage</div>
        </div>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => go('billing-company')} title="Company Billing">
          <div className="stat-label">Current Spend ↗</div>
          <div className="stat-value" style={{ color: '#86efac' }}>${fmtCell(b.total_billed_usd ?? b.current_spend_usd ?? b.total_usd ?? 0)}</div>
          <div className="stat-sub">Active company billing</div>
        </div>
      </div>

      <div className="grid mb">
        <Panel title="Usage trend" sub={trendSeries.length ? `Company API requests over the last ${days} days` : 'Findings across recent PQC scans'}>
          <div className="row mb">
            {[7, 30, 90].map((d) => <button key={d} className={`btn sm ${days === d ? 'primary' : ''}`} onClick={() => setDays(d)}>{d}d</button>)}
          </div>
          {trends.loading ? <Loading /> : (
            <Sparkline
              values={trendSeries.length ? trendSeries : scanSeries}
              labels={trendSeries.length ? trendLabels : scanLabels}
            />
          )}
        </Panel>
        <Panel title="Feature & metered usage" sub="Active PQC & AI tool utilization">
          {(features.loading && billingSummary.loading) ? <Loading /> : (
            <HorizontalBars data={featureBars.length && featureBars.some((x) => x.value > 0) ? featureBars : usageBars} />
          )}
        </Panel>
        <Panel title="Scan risk distribution" sub="Quantum risk breakdown across recent scans">
          {recentScans.loading ? <Loading /> : (
            <DonutChart slices={riskSlices} centerLabel={String(scanList.length)} centerSub="scans" />
          )}
        </Panel>
        {Object.keys(usageMap).length > 0 && (
          <Panel title="Quota utilization" sub="Current billing period consumption vs included limits">
            {Object.entries(usageMap).map(([k, v]) => {
              const used = Number(v?.used ?? 0);
              const inc = Number(v?.included ?? 0);
              const pct = inc > 0 ? (used / inc) * 100 : 0;
              return (
                <Meter
                  key={k}
                  label={k.replace(/_/g, ' ')}
                  pct={pct}
                  display={`${used.toLocaleString()} / ${inc.toLocaleString()}`}
                />
              );
            })}
          </Panel>
        )}
      </div>

      <div className="grid mb">
        <Panel title="Per-developer breakdown" sub="Requests & scans per developer">
          {devs.loading ? <Loading /> : <HorizontalBars data={devBars} />}
        </Panel>
        <Panel title="Billing & usage summary" sub="Current company spend & quota status">
          {billing.loading ? <Loading /> : billing.data ? <JsonView data={billing.data} /> : <div className="muted">No data</div>}
        </Panel>
      </div>

      <Panel title="Bug fixes & remediations" sub="Recent cryptographic fixes recorded by your developers">
        {bugfixes.loading ? <Loading /> : bugfixes.data ? <JsonView data={bugfixes.data} /> : <div className="muted">No data</div>}
      </Panel>
    </div>
  );
}

function DeveloperOverview() {
  const profile = useAsync(() => api.get('/api/v1/developers/profile'), []);
  const usage = useAsync(() => api.get('/api/v1/developers/usage'), []);
  const limits = useAsync(() => api.get('/api/v1/developers/limits'), []);
  const features = useAsync(() => api.get('/api/v1/developers/features'), []);
  const fixes = useAsync(() => api.get('/api/v1/developers/bug-fixes', { query: { limit: 100 } }), []);
  const billUsage = useAsync(() => api.get('/api/v1/developer/billing/usage'), []);

  return (
    <div>
      <PageHeader title="My workspace" sub="Developer self-service: profile, usage, limits, enabled features and your own billing usage (pricing fields are stripped for developer keys by design)." />
      <ErrorBox error={profile.error || usage.error} onRetry={() => { profile.reload(); usage.reload(); }} />
      {(profile.loading || usage.loading) && <Loading />}
      <StatsGrid data={profile.data} />
      <StatsGrid data={usage.data} />
      <div className="grid mb">
        <Panel title="My limits" sub="Rate, token & session ceilings">
          {limits.loading ? <Loading /> : limits.data ? <JsonView data={limits.data} /> : <div className="muted">No data</div>}
        </Panel>
        <Panel title="Enabled features" sub="Capabilities granted to your key">
          {features.loading ? <Loading /> : features.data ? <JsonView data={features.data} /> : <div className="muted">No data</div>}
        </Panel>
      </div>
      <div className="grid">
        <Panel title="Billing usage (current period)" sub="Active cycle consumption">
          {billUsage.loading ? <Loading /> : billUsage.data ? (
            <>
              <div className="mb"><HorizontalBars data={toBars((billUsage.data as any).usage ?? billUsage.data)} /></div>
              <JsonView data={billUsage.data} />
            </>
          ) : <div className="muted">No data</div>}
        </Panel>
        <Panel title="Bug-fix history" sub="Recent remediations recorded">
          {fixes.loading ? <Loading /> : fixes.data ? <JsonView data={fixes.data} /> : <div className="muted">No data</div>}
        </Panel>
      </div>
    </div>
  );
}

export default function OverviewPage() {
  const { session } = useAuth();
  if (!session) return null;
  if (session.tier === 'SUPER_ADMIN') return <SuperOverview />;
  if (session.tier === 'COMPANY_ADMIN') return <CompanyOverview />;
  return <DeveloperOverview />;
}
