import { useState } from 'react';
import { api, downloadFile, fileToBase64 } from '../api/client';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, DataTable, JsonView, Tabs,
  TextField, CodeField, JsonField, SelectField, BoolField, RiskBadge, StatusBadge,
  useAsync, usePagedList, useToast, EndpointRunner, Pagination, SchemaForm,
} from '../components/ui';
import { endpointById } from '../api/endpoints';
import { Bars, DonutChart } from '../components/charts';

const byId = (id: string) => endpointById(id)!;
const RISKS = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NONE'];

export default function ScansPage() {
  const [tab, setTab] = useState('history');
  return (
    <div>
      <PageHeader title="Scans & pipeline" sub="Run cryptographic audits, inspect scan history, and export CBOM, CSV, or PDF reports." />
      <Tabs tabs={[
        { id: 'history', label: 'Scan history & exports' },
        { id: 'pipeline', label: 'Pipeline audit' },
        { id: 'lifecycle', label: 'Scan lifecycle' },
        { id: 'direct', label: 'Direct scans' },
      ]} active={tab} onChange={setTab} />
      {tab === 'history' && <HistoryTab />}
      {tab === 'pipeline' && <PipelineTab />}
      {tab === 'lifecycle' && <LifecycleTab />}
      {tab === 'direct' && <DirectTab />}
    </div>
  );
}

/* ---------- findings rendering for GatewayResponse envelopes ---------- */
export function FindingsView({ data }: { data: any }) {
  if (!data || typeof data !== 'object') return <JsonView data={data} />;
  const findings: any[] = Array.isArray(data.findings) ? data.findings : [];
  return (
    <div>
      <div className="row wrap mb">
        {data.quantum_risk && <RiskBadge risk={data.quantum_risk} />}
        {data.total_findings !== undefined && <span className="badge">{data.total_findings} findings</span>}
        {data.confidence !== undefined && <span className="badge mono">confidence {Number(data.confidence).toFixed?.(2) ?? data.confidence}</span>}
        {data.latency_ms !== undefined && <span className="badge mono">{Math.round(Number(data.latency_ms))} ms</span>}
        {data.model && <span className="badge mono">{data.model}</span>}
      </div>
      {findings.length ? (
        <DataTable rows={findings} columns={['algorithm', 'category', 'cwe_id', 'line_number', 'quantum_risk', 'confidence', 'recommendation']} />
      ) : (
        <div className="muted mb">No findings.</div>
      )}
      <details>
        <summary className="small muted" style={{ cursor: 'pointer' }}>Full details</summary>
        <div className="mt"><JsonView data={data} /></div>
      </details>
    </div>
  );
}

/* ---------- history ---------- */
function HistoryTab() {
  const { toast } = useToast();
  const [risk, setRisk] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const list = usePagedList<any>(
    (limit, offset) => api.get('/api/v1/scans', { query: { limit, offset, risk_filter: risk || undefined } }),
    [risk],
  );

  const openScan = async (row: any) => {
    try {
      const id = row.scan_id || row.id;
      const fresh: any = await api.get(`/api/v1/scans/${id}`);
      setSelected({ ...fresh, __scan_id: id });
    } catch (e) { toast(e instanceof Error ? e.message : 'Failed to load scan', 'error'); }
  };

  const rows: any[] = list.items.map((r: any) => ({ ...r, __id: r.scan_id || r.id }));
  const scanId = selected?.__scan_id || selected?.scan_id || selected?.id;

  return (
    <div>
      {rows.length > 0 && (() => {
        const counts: Record<string, number> = {};
        for (const r of rows) {
          const rk = String(r.quantum_risk || 'NONE').toUpperCase();
          counts[rk] = (counts[rk] || 0) + 1;
        }
        const riskSlices = [
          { label: 'Critical', value: counts.CRITICAL || 0, color: '#ef4444' },
          { label: 'High', value: counts.HIGH || 0, color: '#f59e0b' },
          { label: 'Medium', value: counts.MEDIUM || 0, color: '#615fff' },
          { label: 'Low', value: counts.LOW || 0, color: '#00b8db' },
          { label: 'None / Safe', value: (counts.NONE || 0) + (counts.SAFE || 0), color: '#22c55e' },
        ];
        const findingBars = rows.slice(0, 14).map((r) => ({
          label: String(r.target_name || r.__id || '').slice(0, 12),
          value: Number(r.total_findings ?? 0),
        }));
        return (
          <Card className="mb">
            <SectionTitle title="Scan risk & findings visualization" sub="Quantum risk distribution and findings per scan" />
            <div className="mb"><DonutChart slices={riskSlices} centerLabel={String(rows.length)} centerSub="scans" /></div>
            <Bars data={findingBars} />
          </Card>
        );
      })()}
      <Card className="mb">
        <SectionTitle title="Scan history" sub="Newest first (ScanStore)" action={
          <SelectField label="Risk filter" value={risk} onChange={setRisk} options={RISKS} placeholder="All risks" />
        } />
        {list.loading ? <Loading /> : list.error ? <ErrorBox error={list.error} onRetry={list.reload} /> : (
          <>
            <DataTable rows={rows} columns={['__id', 'target_name', 'quantum_risk', 'total_findings', 'created_at', 'status']} onRow={openScan} />
            <Pagination offset={list.offset} pageSize={list.pageSize} count={list.items.length} onChange={list.setOffset} />
          </>
        )}
      </Card>

      {selected && scanId && (
        <Card>
          <SectionTitle title={`Scan ${scanId}`} sub="Findings & downloadable exports" action={<button className="btn sm ghost" onClick={() => setSelected(null)}>Close</button>} />
          <div className="row wrap mb">
            <button className="btn" onClick={() => downloadFile('GET', `/api/v1/scans/${scanId}/cbom`, `scan-${scanId}-cbom.json`).catch((e) => toast(e.message, 'error'))}>Download CBOM (JSON)</button>
            <button className="btn" onClick={() => downloadFile('GET', `/api/v1/scans/${scanId}/export/csv`, `scan-${scanId}-findings.csv`).catch((e) => toast(e.message, 'error'))}>Export findings (CSV)</button>
            <button className="btn" onClick={() => downloadFile('GET', `/api/v1/scans/${scanId}/report`, `scan-${scanId}-report.json`, { query: { download: true } }).catch((e) => toast(e.message, 'error'))}>Download audit report</button>
          </div>
          <FindingsView data={selected} />
        </Card>
      )}
    </div>
  );
}

/* ---------- pipeline audit ---------- */
function PipelineTab() {
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [filePath, setFilePath] = useState('');
  const [targetName, setTargetName] = useState('input_code.py');
  const [language, setLanguage] = useState('python');
  const [remediate, setRemediate] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  const runAudit = async () => {
    setBusy(true);
    setResult(null);
    try {
      const body: any = { target_name: targetName, language, enable_remediation: remediate };
      if (code) body.code = code;
      if (filePath) body.file_path = filePath;
      const res: any = await api.post('/api/v1/pipeline/audit', body);
      setResult(res);
      toast('Pipeline audit complete', 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : 'Audit failed', 'error'); } finally { setBusy(false); }
  };

  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Run full 29-model audit" sub="5-stage sequential audit (source scan → misuse → GPU classification → remediation → synthesis), persisted to ScanStore" />
        <div className="form-grid">
          <TextField label="File path (server-side)" mono value={filePath} onChange={setFilePath} placeholder="optional — path on gateway host" />
          <TextField label="Target name" value={targetName} onChange={setTargetName} />
          <SelectField label="Language" value={language} onChange={setLanguage} options={['python', 'javascript', 'typescript', 'java', 'c', 'cpp', 'go', 'rust', 'php']} />
        </div>
        <CodeField label="Code (paste source)" value={code} onChange={setCode} rows={10} placeholder={"import Crypto.PublicKey.RSA\nkey = RSA.generate(2048)  # quantum-vulnerable"} />
        <BoolField label="Enable remediation stage" value={remediate} onChange={setRemediate} />
        <button className="btn primary" disabled={busy || (!code && !filePath)} onClick={runAudit}>{busy ? <span className="spinner" /> : 'Run pipeline audit'}</button>
        {result && <div className="mt"><FindingsView data={result} /></div>}
      </Card>

      <UploadAuditCard />
    </div>
  );
}

function UploadAuditCard() {
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [targetName, setTargetName] = useState('uploaded_asset');
  const [language, setLanguage] = useState('python');
  const [remediate, setRemediate] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  const run = async () => {
    if (!files.length) return;
    setBusy(true);
    setResult(null);
    try {
      const payloadFiles = await Promise.all(files.map(async (f) => ({
        path: f.name,
        content_base64: await fileToBase64(f),
      })));
      const res: any = await api.post('/api/v1/pipeline/upload-audit', {
        files: payloadFiles, target_name: targetName, language, enable_remediation: remediate,
      });
      setResult(res);
      toast('Upload audit complete', 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : 'Upload audit failed', 'error'); } finally { setBusy(false); }
  };

  return (
    <Card>
      <SectionTitle title="Audit uploaded files" sub="Base64 uploads (max 200 files / 10 MB total), audited in a tracked temp dir with guaranteed cleanup" />
      <div className="form-grid">
        <TextField label="Target name" value={targetName} onChange={setTargetName} />
        <SelectField label="Language" value={language} onChange={setLanguage} options={['python', 'javascript', 'typescript', 'java', 'c', 'cpp', 'go', 'rust', 'php']} />
      </div>
      <label className="field">
        <span>Files *</span>
        <input type="file" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))} />
      </label>
      {files.length > 0 && <div className="small muted mb">{files.map((f) => f.name).join(', ')}</div>}
      <BoolField label="Enable remediation stage" value={remediate} onChange={setRemediate} />
      <button className="btn primary" disabled={busy || !files.length} onClick={run}>{busy ? <span className="spinner" /> : `Audit ${files.length || ''} file(s)`}</button>
      {result && <div className="mt"><FindingsView data={result} /></div>}
    </Card>
  );
}

/* ---------- lifecycle ---------- */
function LifecycleTab() {
  const { toast } = useToast();
  const [scanId, setScanId] = useState('');
  const [status, setStatus] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const [targetPath, setTargetPath] = useState('./');
  const [language, setLanguage] = useState('python');
  const [classLevel, setClassLevel] = useState('restricted');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [scanSource, setScanSource] = useState(true);
  const [scanBinary, setScanBinary] = useState(false);
  const [scanEntropy, setScanEntropy] = useState(false);
  const [deepScan, setDeepScan] = useState(false);
  const [includeCbom, setIncludeCbom] = useState(true);

  const create = async () => {
    setBusy(true);
    try {
      const scanner_types = [
        ...(scanSource ? ['source'] : []),
        ...(scanBinary ? ['binary'] : []),
        ...(scanEntropy ? ['entropy'] : []),
      ];
      const body: any = {
        target_path: targetPath,
        scanner_types: scanner_types.length ? scanner_types : ['source'],
        classification_level: classLevel,
        language,
        options: { deep_scan: deepScan, include_cbom: includeCbom },
      };
      if (codeSnippet.trim()) body.code = codeSnippet;
      const res: any = await api.post('/api/v1/scan', body);
      const id = res.scan_id || res.id;
      if (id) setScanId(id);
      setStatus(res);
      toast('Scan created', 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : 'Create failed', 'error'); } finally { setBusy(false); }
  };

  const fetchPart = async (part: string) => {
    if (!scanId) return;
    setBusy(true);
    try {
      const path = part === 'status' ? `/api/v1/scan/${scanId}` : `/api/v1/scan/${scanId}/${part}`;
      const res: any = await api.get(path);
      setStatus(res);
    } catch (e) { toast(e instanceof Error ? e.message : 'Request failed', 'error'); } finally { setBusy(false); }
  };

  return (
    <div>
      <Card className="mb">
        <SectionTitle title="Create scan (lifecycle API)" sub="Configure scan targets and options" />
        <div className="form-grid">
          <TextField label="Target path" value={targetPath} onChange={setTargetPath} placeholder="./" />
          <SelectField label="Language" value={language} onChange={setLanguage} options={['python', 'javascript', 'typescript', 'java', 'c', 'cpp', 'go', 'rust']} />
          <SelectField label="Classification level" value={classLevel} onChange={setClassLevel} options={['restricted', 'confidential', 'internal', 'public']} />
        </div>
        <div className="mb" style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          <div className="small muted mb" style={{ fontWeight: 600 }}>Scanner Types &amp; Options</div>
          <div className="form-grid">
            <BoolField label="Source Code Scanner" value={scanSource} onChange={setScanSource} />
            <BoolField label="Binary Scanner" value={scanBinary} onChange={setScanBinary} />
            <BoolField label="Entropy Scanner" value={scanEntropy} onChange={setScanEntropy} />
            <BoolField label="Deep AST Scan" value={deepScan} onChange={setDeepScan} />
            <BoolField label="Include CBOM" value={includeCbom} onChange={setIncludeCbom} />
          </div>
        </div>
        <CodeField label="Inline code (optional)" rows={3} value={codeSnippet} onChange={setCodeSnippet} placeholder="Optional code snippet to scan directly" />
        <button className="btn primary" disabled={busy} onClick={create}>{busy ? <span className="spinner" /> : 'Create scan'}</button>
      </Card>
      <Card>
        <SectionTitle title="Inspect a lifecycle scan" sub="View status, findings, risk, compliance, migration, CBOM & PDF report" />
        <TextField label="Scan ID" mono value={scanId} onChange={setScanId} placeholder="Enter scan ID" />
        <div className="row wrap mb">
          {['status', 'findings', 'risk', 'compliance', 'migration'].map((p) => (
            <button key={p} className="btn sm" disabled={!scanId || busy} onClick={() => fetchPart(p)}>{p === 'status' ? 'Status' : p[0].toUpperCase() + p.slice(1)}</button>
          ))}
          <button className="btn sm" disabled={!scanId} onClick={() => downloadFile('GET', `/api/v1/scan/${scanId}/cbom`, `lifecycle-${scanId}-cbom.json`, { query: { format: 'json' } }).catch((e) => toast(e.message, 'error'))}>CBOM</button>
          <button className="btn sm" disabled={!scanId} onClick={() => downloadFile('POST', `/api/v1/scan/${scanId}/report`, `lifecycle-${scanId}-report.pdf`, { query: { format: 'pdf' } }).catch((e) => toast(e.message, 'error'))}>Report (PDF)</button>
        </div>
        {busy && <Loading />}
        {status && <FindingsView data={status} />}
        {!status && <div className="muted">Create a scan above, or paste an existing scan ID.</div>}
      </Card>
    </div>
  );
}

/* ---------- direct scans ---------- */
function DirectTab() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [srcCode, setSrcCode] = useState('');
  const [srcLang, setSrcLang] = useState('python');
  const [srcPath, setSrcPath] = useState('');
  const [srcDepth, setSrcDepth] = useState('standard');
  const [entData, setEntData] = useState('');
  const [entCode, setEntCode] = useState('');
  const [entContext, setEntContext] = useState('');

  const run = async (label: string, fn: () => Promise<any>) => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fn();
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : `${label} failed`);
    } finally { setBusy(false); }
  };

  const onFile = (kind: 'binary' | 'apk') => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    void run(kind === 'binary' ? 'Binary scan' : 'APK scan', async () => {
      const b64 = await fileToBase64(f);
      return api.post(kind === 'binary' ? '/api/v1/scan/binary' : '/api/v1/scan/apk', {
        binary_data: b64,
        file_path: f.name,
      });
    });
    void toast;
  };

  return (
    <div>
      <ErrorBox error={error} />
      <div className="grid mb">
        <Card>
          <SectionTitle title="Source scan (Model 01)" sub="Analyze source code for cryptographic vulnerabilities" />
          <div className="form-grid">
            <SelectField label="Language" value={srcLang} onChange={setSrcLang} options={['python', 'javascript', 'typescript', 'java', 'c', 'cpp', 'go', 'rust', 'php']} />
            <SelectField label="Scan depth" value={srcDepth} onChange={setSrcDepth} options={['standard', 'deep', 'quick']} />
            <TextField label="File path (optional)" mono value={srcPath} onChange={setSrcPath} />
          </div>
          <CodeField label="Code" value={srcCode} onChange={setSrcCode} rows={8} placeholder="Paste vulnerable code…" />
          <button className="btn primary" disabled={busy || !srcCode} onClick={() => run('Source scan', () => api.post('/api/v1/scan/source', { code: srcCode, file_path: srcPath || undefined, language: srcLang, scan_depth: srcDepth }))}>
            {busy ? <span className="spinner" /> : 'Scan source'}
          </button>
        </Card>

        <Card>
          <SectionTitle title="Entropy analysis (Model 03)" sub="Analyze code, raw data, or context strings" />
          <CodeField label="Code" value={entCode} onChange={setEntCode} rows={4} placeholder="optional code…" />
          <TextField label="Data (text)" value={entData} onChange={setEntData} placeholder="optional raw data string" />
          <TextField label="Context" value={entContext} onChange={setEntContext} placeholder="optional context hint" />
          <button className="btn primary" disabled={busy || (!entCode && !entData && !entContext)} onClick={() => run('Entropy analysis', () => api.post('/api/v1/scan/entropy', { code: entCode || undefined, data: entData || undefined, context: entContext || undefined }))}>
            {busy ? <span className="spinner" /> : 'Analyze entropy'}
          </button>
        </Card>
      </div>

      <div className="grid mb">
        <Card>
          <SectionTitle title="Binary scan (Model 02)" sub="File is base64-encoded in the browser" />
          <label className="field"><span>Binary artifact</span><input type="file" onChange={onFile('binary')} /></label>
          <p className="small muted">Uploads as <span className="mono">{"{ binary_data, file_path }"}</span>.</p>
        </Card>
        <Card>
          <SectionTitle title="APK scan (Model 02)" sub="Android package audit" />
          <label className="field"><span>APK file</span><input type="file" accept=".apk" onChange={onFile('apk')} /></label>
          <p className="small muted">Uploads as <span className="mono">{"{ binary_data, file_path }"}</span>.</p>
        </Card>
      </div>

      {busy && <Loading label="Scanning…" />}
      {result && (
        <Card>
          <SectionTitle title="Scan result" />
          <FindingsView data={result} />
        </Card>
      )}

      <Card className="mt">
        <SectionTitle title="Classification & misuse" sub="Analyze cryptographic primitives and detect misuse patterns" />
        <EndpointRunner endpoint={byId('POST /api/v1/classify')} />
        <EndpointRunner endpoint={byId('POST /api/v1/classify/misuse')} />
      </Card>
    </div>
  );
}
