import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/session';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, JsonView, Tabs,
  SelectField, RiskBadge, StatusBadge, useAsync, usePagedList, useToast,
  Skeleton, SkeletonStats, Pagination, fmtCell,
} from '../components/ui';
import { Donut, Treemap, Bars, toBars, type DonutSlice, type TreemapNode } from '../components/charts';

/* ------------------------------------------------------------------ */
/* Aggregation types                                                   */
/* ------------------------------------------------------------------ */

interface CryptoAsset {
  algorithm: string;
  category: string;
  quantumRisk: string;
  status: string;
  count: number;
  scans: Set<string>;
  files: Set<string>;
}

interface ScanSummary {
  scanId: string;
  targetName: string;
  quantumRisk: string;
  totalFindings: number;
  createdAt: string;
  status: string;
}

const RISK_ORDER = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NONE'];
const RISK_COLORS: Record<string, string> = {
  CRITICAL: '#991b1b',
  HIGH: '#dc2626',
  MEDIUM: '#f59e0b',
  LOW: '#2563eb',
  NONE: '#16a34a',
};
const CATEGORY_COLORS: Record<string, string> = {
  SYMMETRIC_ENCRYPTION: '#615fff',
  ASYMMETRIC_ENCRYPTION: '#863bff',
  HASHING: '#00b8db',
  KEY_EXCHANGE: '#16a34a',
  DIGITAL_SIGNATURE: '#f59e0b',
  RANDOM_NUMBER_GENERATION: '#dc2626',
  PQC: '#0d9488',
  UNKNOWN: '#6b7280',
};

function riskColor(risk: string): string {
  return RISK_COLORS[risk.toUpperCase()] || '#6b7280';
}
function categoryColor(cat: string): string {
  const key = cat.toUpperCase().replace(/[^A-Z_]/g, '_');
  return CATEGORY_COLORS[key] || '#6b7280';
}

/* ------------------------------------------------------------------ */
/* Main page                                                           */
/* ------------------------------------------------------------------ */

export default function CryptoAssetsPage() {
  const { session } = useAuth();
  const [tab, setTab] = useState('overview');
  const [riskFilter, setRiskFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Fetch all scans (paginated, up to 500)
  const scans = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/scans', { query: { limit, offset } }),
    [],
    100,
  );

  // Fetch detailed findings for each scan (the list endpoint may not embed them).
  const [detailed, setDetailed] = useState<Record<string, any[]>>({});
  const [detailsLoading, setDetailsLoading] = useState(false);
  const fetchedRef = useState<Set<string>>(() => new Set())[0];

  useEffect(() => {
    if (scans.loading || scans.error || !scans.items.length) return;
    let cancelled = false;
    (async () => {
      setDetailsLoading(true);
      for (const scan of scans.items) {
        const scanId = scan.scan_id || scan.id;
        if (!scanId || fetchedRef.has(scanId)) continue;
        // If findings are already embedded, skip the extra request.
        if (Array.isArray(scan.findings) && scan.findings.length) {
          fetchedRef.add(scanId);
          setDetailed((d) => ({ ...d, [scanId]: scan.findings }));
          continue;
        }
        try {
          const detail: any = await api.get(`/api/v1/scans/${scanId}`);
          if (cancelled) return;
          fetchedRef.add(scanId);
          const findings: any[] = Array.isArray(detail?.findings) ? detail.findings : [];
          setDetailed((d) => ({ ...d, [scanId]: findings }));
        } catch {
          fetchedRef.add(scanId); // don't retry failing scans in a loop
          setDetailed((d) => ({ ...d, [scanId]: [] }));
        }
      }
      if (!cancelled) setDetailsLoading(false);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scans.items, scans.loading, scans.error]);

  // Aggregate crypto assets from all scan findings
  const { assets, scanSummaries, loading, error } = useMemo(() => {
    if (scans.loading || scans.error) {
      return { assets: [] as CryptoAsset[], scanSummaries: [] as ScanSummary[], loading: scans.loading, error: scans.error };
    }
    const assetMap = new Map<string, CryptoAsset>();
    const summaries: ScanSummary[] = [];

    for (const scan of scans.items) {
      const scanId = scan.scan_id || scan.id;
      const targetName = scan.target_name || scan.file_path || scanId;
      const quantumRisk = (scan.quantum_risk || 'NONE').toUpperCase();
      const totalFindings = scan.total_findings || 0;
      const createdAt = scan.created_at || scan.timestamp || '';
      const status = scan.status || 'completed';

      summaries.push({ scanId, targetName, quantumRisk, totalFindings, createdAt, status });

      const findings: any[] = detailed[scanId] || scan.findings || [];
      for (const f of findings) {
        const algo = (f.algorithm || f.name || 'UNKNOWN').toUpperCase();
        const cat = (f.category || 'UNKNOWN').toUpperCase();
        const risk = (f.quantum_risk || quantumRisk || 'NONE').toUpperCase();
        const fStatus = (f.status || 'DETECTED').toUpperCase();
        const file = f.file_path || f.code_snippet || targetName;

        const key = `${algo}|${cat}|${risk}`;
        if (assetMap.has(key)) {
          const a = assetMap.get(key)!;
          a.count++;
          a.scans.add(scanId);
          a.files.add(file);
        } else {
          assetMap.set(key, {
            algorithm: algo,
            category: cat,
            quantumRisk: risk,
            status: fStatus,
            count: 1,
            scans: new Set([scanId]),
            files: new Set([file]),
          });
        }
      }
    }

    return {
      assets: Array.from(assetMap.values()).sort((a, b) => b.count - a.count),
      scanSummaries: summaries.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
      loading: detailsLoading,
      error: null,
    };
  }, [scans.items, scans.loading, scans.error, detailed, detailsLoading]);

  // Apply filters
  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      if (riskFilter && a.quantumRisk !== riskFilter) return false;
      if (categoryFilter && a.category !== categoryFilter) return false;
      return true;
    });
  }, [assets, riskFilter, categoryFilter]);

  // Chart data
  const riskDonut: DonutSlice[] = useMemo(() => {
    const byRisk = new Map<string, number>();
    for (const a of filteredAssets) {
      byRisk.set(a.quantumRisk, (byRisk.get(a.quantumRisk) || 0) + a.count);
    }
    return RISK_ORDER
      .filter((r) => byRisk.has(r))
      .map((r) => ({ label: r, value: byRisk.get(r)!, color: riskColor(r) }));
  }, [filteredAssets]);

  const categoryDonut: DonutSlice[] = useMemo(() => {
    const byCat = new Map<string, number>();
    for (const a of filteredAssets) {
      byCat.set(a.category, (byCat.get(a.category) || 0) + a.count);
    }
    return Array.from(byCat.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([cat, count]) => ({ label: cat, value: count, color: categoryColor(cat) }));
  }, [filteredAssets]);

  const algoTreemap: TreemapNode[] = useMemo(() => {
    const byAlgo = new Map<string, number>();
    for (const a of filteredAssets) {
      byAlgo.set(a.algorithm, (byAlgo.get(a.algorithm) || 0) + a.count);
    }
    return Array.from(byAlgo.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([algo, count]) => ({ label: algo, value: count }));
  }, [filteredAssets]);

  const categories = useMemo(() => Array.from(new Set(assets.map((a) => a.category))).sort(), [assets]);

  const totalFindings = filteredAssets.reduce((s, a) => s + a.count, 0);
  const uniqueAlgorithms = new Set(filteredAssets.map((a) => a.algorithm)).size;
  const criticalCount = filteredAssets.filter((a) => a.quantumRisk === 'CRITICAL').reduce((s, a) => s + a.count, 0);

  if (session?.tier === 'DEVELOPER') {
    return (
      <div>
        <PageHeader title="Crypto assets" sub="Developer keys are self-scoped — run scans from the Scans & pipeline page to populate your own crypto inventory." />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Cryptographic assets"
        sub="Graph view of every crypto algorithm, key and primitive discovered across your company's scans. Aggregated from the scan store (GET /api/v1/scans) and CycloneDX CBOM exports."
      />

      <ErrorBox error={error} onRetry={scans.reload} />

      {(scans.loading || loading) && <SkeletonStats count={4} />}

      {!scans.loading && !loading && (
        <>
          <div className="grid cols-4 mb">
            <Card>
              <div className="stat-label">Total findings</div>
              <div className="stat-value">{totalFindings}</div>
              <div className="stat-sub">across {scanSummaries.length} scans</div>
            </Card>
            <Card>
              <div className="stat-label">Unique algorithms</div>
              <div className="stat-value">{uniqueAlgorithms}</div>
              <div className="stat-sub">{categories.length} categories</div>
            </Card>
            <Card>
              <div className="stat-label">Critical risk</div>
              <div className="stat-value" style={{ color: 'var(--q-error)' }}>{criticalCount}</div>
              <div className="stat-sub">quantum-vulnerable</div>
            </Card>
            <Card>
              <div className="stat-label">Scans analyzed</div>
              <div className="stat-value">{scanSummaries.length}</div>
              <div className="stat-sub">from scan store</div>
            </Card>
          </div>

          <Tabs
            tabs={[
              { id: 'overview', label: 'Graph overview' },
              { id: 'assets', label: 'Asset inventory' },
              { id: 'scans', label: 'Scan history' },
            ]}
            active={tab}
            onChange={setTab}
          />

          {tab === 'overview' && (
            <div>
              <Card className="mb">
                <SectionTitle
                  title="Quantum risk distribution"
                  sub="Findings grouped by quantum risk level (CRITICAL → NONE)"
                  action={
                    <SelectField
                      label="Risk filter"
                      value={riskFilter}
                      onChange={setRiskFilter}
                      options={RISK_ORDER}
                      placeholder="All risks"
                    />
                  }
                />
                {riskDonut.length ? (
                  <Donut data={riskDonut} centerLabel="findings" centerValue={totalFindings} />
                ) : (
                  <div className="empty">No findings match the current filters.</div>
                )}
              </Card>

              <div className="grid cols-2 mb">
                <Card>
                  <SectionTitle
                    title="By category"
                    sub="Symmetric, asymmetric, hashing, key exchange…"
                    action={
                      <SelectField
                        label="Category"
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        options={categories}
                        placeholder="All categories"
                      />
                    }
                  />
                  {categoryDonut.length ? (
                    <Donut data={categoryDonut} size={160} thickness={22} centerLabel="categories" />
                  ) : (
                    <div className="empty">No data</div>
                  )}
                </Card>

                <Card>
                  <SectionTitle title="Top algorithms" sub="Most frequently detected (treemap)" />
                  {algoTreemap.length ? (
                    <Treemap data={algoTreemap} height={220} />
                  ) : (
                    <div className="empty">No data</div>
                  )}
                </Card>
              </div>

              <Card>
                <SectionTitle title="Findings by algorithm" sub="Bar chart of detection counts" />
                {filteredAssets.length ? (
                  <Bars
                    data={toBars(
                      filteredAssets.slice(0, 18).map((a) => ({ label: a.algorithm, value: a.count })),
                      18,
                    )}
                    height={140}
                  />
                ) : (
                  <div className="empty">No data</div>
                )}
              </Card>
            </div>
          )}

          {tab === 'assets' && (
            <Card>
              <SectionTitle
                title="Asset inventory"
                sub={`${filteredAssets.length} unique algorithm/category/risk combinations`}
                action={
                  <div className="row">
                    <SelectField label="Risk" value={riskFilter} onChange={setRiskFilter} options={RISK_ORDER} placeholder="All" />
                    <SelectField label="Category" value={categoryFilter} onChange={setCategoryFilter} options={categories} placeholder="All" />
                  </div>
                }
              />
              {filteredAssets.length ? (
                <DataTable
                  rows={filteredAssets.map((a) => ({
                    algorithm: a.algorithm,
                    category: a.category,
                    quantum_risk: a.quantumRisk,
                    status: a.status,
                    count: a.count,
                    scans: a.scans.size,
                    files: a.files.size,
                  }))}
                  columns={['algorithm', 'category', 'quantum_risk', 'status', 'count', 'scans', 'files']}
                />
              ) : (
                <div className="empty">No assets match the current filters.</div>
              )}
            </Card>
          )}

          {tab === 'scans' && (
            <Card>
              <SectionTitle title="Scan history" sub="GET /api/v1/scans — newest first" />
              {scanSummaries.length ? (
                <>
                  <DataTable
                    rows={scanSummaries.map((s) => ({
                      scan_id: s.scanId,
                      target_name: s.targetName,
                      quantum_risk: s.quantumRisk,
                      total_findings: s.totalFindings,
                      created_at: s.createdAt,
                      status: s.status,
                    }))}
                    columns={['scan_id', 'target_name', 'quantum_risk', 'total_findings', 'created_at', 'status']}
                  />
                  <Pagination
                    offset={scans.offset}
                    pageSize={scans.pageSize}
                    count={scans.items.length}
                    onChange={scans.setOffset}
                  />
                </>
              ) : (
                <div className="empty">No scans found. Run a scan from the Scans & pipeline page.</div>
              )}
            </Card>
          )}
        </>
      )}

      {!scans.loading && !loading && scanSummaries.length === 0 && (
        <Card>
          <div className="empty" style={{ padding: 40 }}>
            <h3 style={{ margin: '0 0 8px' }}>No crypto assets yet</h3>
            <p className="muted">
              Run a scan from the <strong>Scans & pipeline</strong> page to discover cryptographic assets.
              Results will appear here as interactive graphs.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}