import { useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/session';
import {
  Card, SectionTitle, PageHeader, Loading, ErrorBox, JsonView, EndpointRunner,
  TextField, CodeField, SelectField, NumberField, useAsync, useToast,
} from '../components/ui';
import { ENDPOINTS, type EndpointDef } from '../api/endpoints';
import { FindingsView } from './Scans';

export const SECTION_META: Record<string, { title: string; sub: string }> = {
  risk: {
    title: 'Risk & quantum scoring',
    sub: 'QARS (Model 25), portfolio risk, temporal forecasts, Monte Carlo Q-Day (Model 26), GNN risk (Model 19), HNDL/Mosca economics, attack costs, the PQC matrix and QSCRS.',
  },
  quantum: {
    title: 'Quantum economics',
    sub: 'Attack costs, PQC replacement matrix, QSCRS, temporal-risk prediction/retraining, migration-cost modelling (Model 28) and Mosca/HNDL batch scoring.',
  },
  'knowledge-llm': {
    title: 'Knowledge, RAG & LLM',
    sub: 'CDKG knowledge graph (12), RAG search (13), hybrid/vector retrieval (14/15), source trust (17), temporal KG (18), vuln intel (22), crypto-API KB (21), compliance KB (24), DeepSeek generation (08) and conversational AI chat (07–11).',
  },
  compliance: {
    title: 'Compliance',
    sub: 'CERT-In and DPDP checks (India), DST roadmap/status, and per-scan compliance reports — the same checks the IDE surfaces.',
  },
  remediation: {
    title: 'Remediation',
    sub: 'Generate PQC remediation diffs, evaluate and manage remediation rules (target family → recommended replacement), and build migration roadmaps with Gantt timelines.',
  },
  'redteam-security': {
    title: 'Red team & security',
    sub: 'AI red-team campaigns (Model 29), robustness detection (05), trapdoor IOC scan (23), quantum hardware status/estimate/run, and the red-team timeline.',
  },
  'pipeline-scans': {
    title: 'Pipeline & scan store',
    sub: 'Sequential 29-model audit and ScanStore history/exports (also available as bespoke pages under Scans & pipeline).',
  },
  scans: {
    title: 'Scan lifecycle (compat)',
    sub: 'V3 scan lifecycle endpoints: create, status, findings, CBOM, risk, compliance, migration and report generation.',
  },
  classify: {
    title: 'Classification',
    sub: 'CryptoClassLLM classification (04) and misuse detection (06).',
  },
  system: {
    title: 'System',
    sub: 'Health probes, resource telemetry, confidence calibration (Model 28), VRAM eviction and model inventory.',
  },
};

export default function ToolkitPage({ section }: { section: string }) {
  const { session } = useAuth();
  const meta = SECTION_META[section] || { title: section, sub: '' };
  const [query, setQuery] = useState('');
  const endpoints = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENDPOINTS.filter((e) => {
      if (e.section !== section) return false;
      if (session && !e.roles.includes(session.tier)) return false;
      if (!q) return true;
      return `${e.method} ${e.path} ${e.title} ${e.description}`.toLowerCase().includes(q);
    });
  }, [section, session, query]);

  return (
    <div>
      <PageHeader title={meta.title} sub={meta.sub} />
      {section === 'knowledge-llm' && <ChatCard />}
      {section === 'redteam-security' && <HardwareStatusCard />}
      {section === 'compliance' && <ComplianceQuickCard />}
      <Card className="mb">
        <div className="row spread">
          <strong className="small">Endpoints in this section</strong>
          <span className="badge">{endpoints.length}</span>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by path, title or description…"
          aria-label="Filter endpoints in this section"
          style={{ marginTop: 8 }}
        />
      </Card>
      {endpoints.length === 0 && <div className="alert warn">{query ? `No endpoints match “${query}”.` : 'No endpoints for your tier in this section.'}</div>}
      {endpoints.map((ep) => (
        <EndpointRunner key={ep.id} endpoint={ep} />
      ))}
    </div>
  );
}

function ChatCard() {
  const { toast } = useToast();
  const [model, setModel] = useState('deepseek_coder');
  const [temperature, setTemperature] = useState<any>(0.2);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([
    { role: 'assistant', content: 'Ask about PQC migration, quantum risk, or paste code to review. Examples: “migrate RSA-2048”, “show Python ML-DSA code”, “explain ML-KEM-768”.' },
  ]);

  const extractReply = (res: any): string => {
    if (!res) return '(empty response)';
    if (typeof res === 'string') return res;
    const cand = res.reply ?? res.content ?? res.text ?? res.message ?? res.answer ?? res.metadata?.reply ?? res.metadata?.content;
    if (typeof cand === 'string') return cand;
    if (Array.isArray(res.choices) && res.choices[0]?.message?.content) return res.choices[0].message.content;
    if (Array.isArray(res.messages) && res.messages.length) return String(res.messages[res.messages.length - 1].content ?? '');
    return JSON.stringify(res, null, 2).slice(0, 4000);
  };

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const history = [...messages.filter((m) => m.role !== 'assistant' || messages.indexOf(m) > 0), { role: 'user', content: text }];
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setInput('');
    setBusy(true);
    try {
      const res: any = await api.post('/api/v1/ai/chat', {
        model,
        messages: history.map((m) => ({ role: m.role, content: m.content })),
        temperature: Number(temperature ?? 0.2),
        max_tokens: 1024,
        stream: false,
      });
      setMessages((m) => [...m, { role: 'assistant', content: extractReply(res) }]);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Chat failed', 'error');
      setMessages((m) => [...m, { role: 'assistant', content: `Error: ${e instanceof Error ? e.message : 'request failed'}` }]);
    } finally { setBusy(false); }
  };

  return (
    <Card className="mb">
      <SectionTitle title="AI chat (Models 07–11)" sub="POST /api/v1/ai/chat — non-streaming turn-based chat; the raw schema form below exposes stream=true" />
      <div className="form-grid">
        <SelectField label="Model" value={model} onChange={setModel} options={['deepseek_coder', 'deepseek_v4_flash']} />
        <NumberField label="Temperature" value={temperature} onChange={setTemperature} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 420, overflowY: 'auto', marginBottom: 12 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '82%' }}>
            <div className="small muted mb" style={{ marginBottom: 2 }}>{m.role === 'user' ? 'You' : 'QIROVA AI'}</div>
            <div className="card" style={{ padding: '9px 12px', whiteSpace: 'pre-wrap', background: m.role === 'user' ? 'linear-gradient(92deg,#615fff,#863bff)' : undefined, color: m.role === 'user' ? '#fff' : undefined }}>
              {m.content}
            </div>
          </div>
        ))}
        {busy && <Loading label="Thinking…" />}
      </div>
      <div className="row">
        <input type="text" value={input} placeholder="Ask about RSA migration, ML-KEM, quantum risk…" onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void send(); }} />
        <button className="btn primary" disabled={busy || !input.trim()} onClick={() => void send()}>Send</button>
      </div>
    </Card>
  );
}

function HardwareStatusCard() {
  const status = useAsync(() => api.get('/api/v1/redteam/hardware/status'), []);
  return (
    <Card className="mb">
      <SectionTitle title="Quantum hardware status" sub="GET /api/v1/redteam/hardware/status — IBM QPU availability before estimating/running" action={<button className="btn sm" onClick={status.reload}>Refresh</button>} />
      {status.loading ? <Loading /> : status.error ? <ErrorBox error={status.error} onRetry={status.reload} /> : status.data ? <JsonView data={status.data} /> : null}
    </Card>
  );
}

function ComplianceQuickCard() {
  const { toast } = useToast();
  const [algo, setAlgo] = useState('RSA-2048');
  const [region, setRegion] = useState('IN');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [scanId, setScanId] = useState('');

  const run = async (path: string, label: string) => {
    setBusy(true);
    try {
      const res: any = await api.post(path, { algorithm: algo || undefined, region });
      setResult(res);
      toast(label, 'ok');
    } catch (e) { toast(e instanceof Error ? e.message : `${label} failed`, 'error'); } finally { setBusy(false); }
  };

  return (
    <Card className="mb">
      <SectionTitle title="Quick compliance check" sub="POST /compliance/cert-in/check and /compliance/dpdp/check with an algorithm + region" />
      <div className="form-grid">
        <TextField label="Algorithm" value={algo} onChange={setAlgo} placeholder="RSA-2048, ECDSA-P256…" />
        <TextField label="Region" value={region} onChange={setRegion} placeholder="IN" />
        <TextField label="Scan ID (for report)" mono value={scanId} onChange={setScanId} placeholder="GET /compliance/report/{scan_id}" />
      </div>
      <div className="row wrap">
        <button className="btn primary" disabled={busy} onClick={() => run('/api/v1/compliance/cert-in/check', 'CERT-In check complete')}>{busy ? <span className="spinner" /> : 'CERT-In check'}</button>
        <button className="btn" disabled={busy} onClick={() => run('/api/v1/compliance/dpdp/check', 'DPDP check complete')}>DPDP check</button>
        {scanId && (
          <button className="btn" disabled={busy} onClick={async () => {
            setBusy(true);
            try { setResult(await api.get(`/api/v1/compliance/report/${scanId}`)); } catch (e) { toast(e instanceof Error ? e.message : 'Report failed', 'error'); } finally { setBusy(false); }
          }}>Scan compliance report</button>
        )}
      </div>
      {result && <div className="mt"><FindingsView data={result} /></div>}
    </Card>
  );
}

export function endpointVisible(ep: EndpointDef, tier: string | undefined): boolean {
  return !!tier && ep.roles.includes(tier as any);
}
