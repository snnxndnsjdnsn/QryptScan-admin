import { useState } from 'react';
import { useAuth } from '../auth/session';
import { api } from '../api/client';
import {
  Card, StatCard, SectionTitle, Loading, ErrorBox, JsonView, PageHeader,
  useAsync, fmtCell, Skeleton, SkeletonStats,
} from '../components/ui';
import { Bars, Sparkline, Meter, toBars, toSeries } from '../components/charts';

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
  const usage = useAsync(() => api.get('/api/v1/admin/analytics/usage', { query: { days } }), [days]);
  const billing = useAsync(() => api.get('/api/v1/admin/analytics/billing'), []);
  const health = useAsync(() => api.get('/api/v1/health', { unauthenticated: true, noTenant: true }), []);
  const resources = useAsync(() => api.get('/api/v1/system/resources'), []);
  const models = useAsync(() => api.get('/api/v1/models/status'), []);

  const g = global.data || {};
  return (
    <div>
      <PageHeader title="Platform overview" sub="Super Admin view: every company, developer, key and the whole platform's usage and billing. Use the Acting company selector (top bar) to drill into company-scoped data." />
      <ErrorBox error={global.error || companies.error || usage.error} onRetry={() => { global.reload(); companies.reload(); usage.reload(); billing.reload(); }} />

      {(global.loading || companies.loading) && <SkeletonStats count={4} />}
      {!global.loading && !companies.loading && (
        <div className="grid cols-4 mb">
          <StatCard label="Total companies" value={g.total_companies} sub={g.active_companies !== undefined ? `${g.active_companies} active` : undefined} />
          <StatCard label="Total developers" value={g.total_developers} sub={g.active_developers !== undefined ? `${g.active_developers} active` : undefined} />
          <StatCard label="Total keys" value={g.total_keys} />
          <StatCard label="Requests today" value={g.requests_today} sub={g.tokens_this_month !== undefined ? `${g.tokens_this_month} tokens this month` : undefined} />
        </div>
      )}

      <div className="grid cols-2 mb">
        <Panel title="Top companies by usage" sub="GET /api/v1/admin/analytics/global · top_companies_by_usage">
          {companies.loading ? <Skeleton rows={4} /> : <Bars data={toBars((global.data as any)?.top_companies_by_usage ?? companies.data)} />}
        </Panel>
        <Panel title="Per-company breakdown" sub="GET /api/v1/admin/analytics/companies">
          {companies.loading ? <Skeleton rows={4} /> : companies.data ? <Bars data={toBars(companies.data)} /> : <div className="muted">No data</div>}
        </Panel>
      </div>

      <div className="grid cols-2 mb">
        <Panel title="Usage trend" sub={`GET /api/v1/admin/analytics/usage?days=${days}`}>
          <div className="row mb">
            {[7, 30, 90, 365].map((d) => (
              <button key={d} className={`btn sm ${days === d ? 'primary' : ''}`} onClick={() => setDays(d)}>{d}d</button>
            ))}
          </div>
          {usage.loading ? <Skeleton rows={3} /> : <Sparkline values={toSeries(usage.data)} />}
        </Panel>
        <Panel title="Billing overview" sub="GET /api/v1/admin/analytics/billing">
          {billing.loading ? <Skeleton rows={3} /> : billing.error ? <ErrorBox error={billing.error} onRetry={billing.reload} /> : billing.data ? (<><StatsGrid data={billing.data} /><JsonView data={billing.data} /></>) : <div className="muted">No data</div>}
        </Panel>
      </div>

      <div className="grid cols-3 mb">
        <Panel title="Gateway health" sub="GET /api/v1/health">
          {health.loading ? <Skeleton rows={3} /> : health.data ? (
            <>
              <div className="row mb"><span className="badge info">{String((health.data as any).gateway)}</span><span className="badge mono">{String((health.data as any).mode)}</span></div>
              <JsonView data={(health.data as any).summary ?? health.data} />
            </>
          ) : <div className="muted">No data</div>}
        </Panel>
        <Panel title="System resources" sub="GET /api/v1/system/resources">
          {resources.loading ? <Skeleton rows={3} /> : resources.data ? (
            <>
              <Meter label="VRAM" pct={(resources.data as any).vram_percent ?? 0} display={`${(resources.data as any).vram_used_gb ?? '—'} / ${(resources.data as any).vram_total_gb ?? '—'} GB`} />
              <Meter label="RAM" pct={(resources.data as any).ram_percent ?? 0} display={`${(resources.data as any).ram_used_gb ?? '—'} / ${(resources.data as any).ram_total_gb ?? '—'} GB`} />
              <div className="small muted">{(resources.data as any).gpu_name ?? ''} · active model: {(resources.data as any).active_model ?? 'none'}</div>
            </>
          ) : <div className="muted">No data</div>}
        </Panel>
        <Panel title="Model inventory" sub="GET /api/v1/models/status">
          {models.loading ? <Skeleton rows={3} /> : models.data ? (
            <>
              <div className="row mb">
                <span className="badge primary">{(models.data as any).count} models</span>
                <span className="badge cyan">{(models.data as any).wired} wired</span>
              </div>
              <JsonView data={models.data} />
            </>
          ) : <div className="muted">No data</div>}
        </Panel>
      </div>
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
  const bugfixes = useAsync(() => api.get('/api/v1/companies/analytics/bug-fixes', { query: { limit: 100 } }), []);

  const err = dash.error || overview.error || trends.error;
  return (
    <div>
      <PageHeader title="Company overview" sub="Your company's developers, usage, feature adoption and billing. As Super Admin, set the Acting company in the top bar first." />
      <ErrorBox error={err} onRetry={() => { dash.reload(); overview.reload(); trends.reload(); }} />
      {(dash.loading || overview.loading) && <Loading />}
      <StatsGrid data={dash.data} />
      <StatsGrid data={overview.data} />

      <div className="grid cols-2 mb">
        <Panel title="Usage trend" sub="GET /api/v1/companies/analytics/usage-trends">
          <div className="row mb">
            {[7, 30, 90].map((d) => <button key={d} className={`btn sm ${days === d ? 'primary' : ''}`} onClick={() => setDays(d)}>{d}d</button>)}
          </div>
          {trends.loading ? <Loading /> : <Sparkline values={toSeries(trends.data)} />}
        </Panel>
        <Panel title="Feature usage" sub="GET /api/v1/companies/analytics/features">
          {features.loading ? <Loading /> : <Bars data={toBars(features.data)} />}
        </Panel>
      </div>

      <div className="grid cols-2 mb">
        <Panel title="Per-developer breakdown" sub="GET /api/v1/companies/analytics/developers">
          {devs.loading ? <Loading /> : <Bars data={toBars(devs.data)} />}
        </Panel>
        <Panel title="Billing & usage summary" sub="GET /api/v1/companies/billing">
          {billing.loading ? <Loading /> : billing.data ? (<><StatsGrid data={billing.data} /><JsonView data={billing.data} /></>) : <div className="muted">No data</div>}
        </Panel>
      </div>

      <Panel title="Bug fixes" sub="GET /api/v1/companies/analytics/bug-fixes">
        {bugfixes.loading ? <Loading /> : bugfixes.data ? <JsonView data={bugfixes.data} /> : <div className="muted">No data</div>}
      </Panel>
      {dash.data && <div className="mt"><JsonView data={dash.data} title="Raw company dashboard payload" /></div>}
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
      <div className="grid cols-2 mb">
        <Panel title="My limits" sub="GET /api/v1/developers/limits">
          {limits.loading ? <Loading /> : limits.data ? <JsonView data={limits.data} /> : <div className="muted">No data</div>}
        </Panel>
        <Panel title="Enabled features" sub="GET /api/v1/developers/features">
          {features.loading ? <Loading /> : features.data ? <JsonView data={features.data} /> : <div className="muted">No data</div>}
        </Panel>
      </div>
      <div className="grid cols-2">
        <Panel title="Billing usage (current period)" sub="GET /api/v1/developer/billing/usage">
          {billUsage.loading ? <Loading /> : billUsage.data ? <JsonView data={billUsage.data} /> : <div className="muted">No data</div>}
        </Panel>
        <Panel title="Bug-fix history" sub="GET /api/v1/developers/bug-fixes">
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
