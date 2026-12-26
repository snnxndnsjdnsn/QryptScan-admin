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
    sub: 'Portfolio risk, temporal forecasts, Q-Day simulations, and PQC readiness scoring.',
  },
  quantum: {
    title: 'Quantum economics',
    sub: 'Attack cost estimates, PQC replacement matrix, migration cost modeling, and HNDL/Mosca scoring.',
  },
  'knowledge-llm': {
    title: 'Knowledge, RAG & LLM',
    sub: 'Knowledge graph queries, semantic search, vulnerability intelligence, and AI chat.',
  },
  compliance: {
    title: 'Compliance',
    sub: 'CERT-In, DPDP, and DST compliance checks and per-scan compliance reports.',
  },
  remediation: {
    title: 'Remediation',
    sub: 'PQC remediation diffs, migration rules, and migration roadmaps.',
  },
  'redteam-security': {
    title: 'Red team & security',
    sub: 'AI red-team campaigns, robustness detection, trapdoor IOC scans, and quantum hardware runs.',
  },
  'pipeline-scans': {
    title: 'Pipeline & scan store',
    sub: 'Full audit pipeline and scan history exports.',
  },
  scans: {
    title: 'Scan lifecycle',
    sub: 'Create and inspect scans, findings, risk, compliance, migration, and reports.',
  },
  classify: {
    title: 'Classification',
    sub: 'Cryptographic algorithm classification and misuse detection.',
  },
  system: {
    title: 'System',
    sub: 'Service health, resource telemetry, and model inventory.',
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
      <SectionTitle title="AI chat (Models 07–11)" sub="Non-streaming turn-based chat" />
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
  const m = ((status.data as any)?.metadata || status.data || {}) as any;
  const backends: any[] = Array.isArray(m.backends) ? m.backends : [];

  return (
    <Card className="mb">
      <SectionTitle title="Quantum hardware status" sub="IBM QPU availability, access gate & active pricing" action={<button className="btn sm" onClick={status.reload}>Refresh</button>} />
      {status.loading ? <Loading /> : status.error ? <ErrorBox error={status.error} onRetry={status.reload} /> : status.data ? (
        <div>
          <div className="grid cols-4 mb">
            <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <div className="stat-label">IBM Token</div>
              <div className="mt"><span className={`badge ${m.token_configured ? 'ok' : 'warn'}`}>{m.token_configured ? `Configured (${m.token_source || 'gateway'})` : 'Not Set / Admin-Gated'}</span></div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <div className="stat-label">Hardware Access Gate</div>
              <div className="mt"><span className={`badge ${m.can_run_hardware ? 'ok' : 'warn'}`}>{m.can_run_hardware ? 'Authorized' : m.caller_tier === 'super_admin' ? 'Grant-Only (Super Admin)' : 'Restricted'}</span></div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <div className="stat-label">Discovered QPUs</div>
              <div className="stat-value" style={{ fontSize: 20, color: '#00d3f2' }}>{backends.length}</div>
            </div>
            <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <div className="stat-label">QPU Rate / Max Job</div>
              <div className="stat-value" style={{ fontSize: 18 }}>${m.rate_per_minute_usd ?? 96}/m · ${m.max_job_usd ?? 600}</div>
            </div>
          </div>
          {m.note && <div className="alert info small mb">{String(m.note)}</div>}
          {m.access_reason && <div className="small muted">{String(m.access_reason)}</div>}
        </div>
      ) : null}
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
