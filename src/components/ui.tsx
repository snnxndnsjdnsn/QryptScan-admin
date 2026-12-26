import {
  createContext, Fragment, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from 'react';
import { api, downloadFile, ApiError } from '../api/client';
import type { EndpointDef, FieldDef, ParamDef } from '../api/endpoints';

/* ---------------- toasts ---------------- */
interface Toast { id: number; msg: string; kind: 'ok' | 'error' | 'info' }
const ToastCtx = createContext<{ toast: (msg: string, kind?: Toast['kind']) => void }>({ toast: () => {} });
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toast = useCallback((msg: string, kind: Toast['kind'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
  }, []);
  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>{t.msg}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------------- async hook ---------------- */
/**
 * Data-fetching hook with built-in race protection.
 *
 * Every effect run gets its own AbortController; when deps change (or the
 * component unmounts) the in-flight request is aborted and its result is
 * discarded, so rapid filter switching can never let a stale response
 * overwrite fresh data. Aborts are silent (not surfaced as errors).
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const abortRef = useRef<AbortController | null>(null);
  const reload = useCallback(async () => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    setError(null);
    try {
      const d = await fnRef.current();
      if (ac.signal.aborted) return;
      setData(d);
    } catch (e) {
      if (ac.signal.aborted) return;
      if (e instanceof DOMException && e.name === 'AbortError') return;
      if ((e as Error)?.name === 'RequestAbortedError') return;
      setError(e instanceof Error ? e.message : 'Request failed');
    } finally {
      if (!ac.signal.aborted) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    void reload();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload]);
  return { data, loading, error, reload, setData };
}

/**
 * Paginated list helper for bare-array list endpoints (limit/offset, no total in payload).
 *
 * Race-protected like `useAsync`: each fetch owns an AbortController; changing
 * filters or unmounting aborts the in-flight request so stale pages can never
 * overwrite fresh ones. `hasNext` is a best-effort heuristic (the gateway list
 * endpoints return bare arrays without a total); prefer the API's `total`
 * field when one is ever added.
 */
export function usePagedList<T = any>(fetcher: (limit: number, offset: number) => Promise<T[]>, deps: unknown[] = [], pageSize = 50) {
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const abortRef = useRef<AbortController | null>(null);
  const reload = useCallback(async () => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    setError(null);
    try {
      const r = await fetcherRef.current(pageSize, offset);
      if (ac.signal.aborted) return;
      setItems(Array.isArray(r) ? r : []);
    } catch (e) {
      if (ac.signal.aborted) return;
      setError(e instanceof Error ? e.message : 'Request failed');
      setItems([]);
    } finally {
      if (!ac.signal.aborted) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, pageSize, ...deps]);
  useEffect(() => {
    setOffset(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    void reload();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload]);
  const hasNext = items.length >= pageSize;
  return { items, loading, error, reload, offset, setOffset, hasNext, pageSize };
}

/* ---------------- small components ---------------- */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="row spread mb">
      <div>
        <h2 className="section">{title}</h2>
        {sub && <p className="section-sub" style={{ marginBottom: 0 }}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <Card>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? '—'}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </Card>
  );
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return <div className="row"><span className="spinner" /><span className="muted">{label}</span></div>;
}

/** Structural loading placeholder — keeps layout stable while data loads. */
export function Skeleton({ rows = 3, className = '' }: { rows?: number; className?: string }) {
  return (
    <div className={`skeleton ${className}`} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`skeleton-line ${i === 0 ? 'w-60' : i % 2 ? 'w-90' : 'w-75'}`} />
      ))}
    </div>
  );
}

/** Skeleton variant shaped like a stat card grid. */
export function SkeletonStats({ count = 4 }: { count?: number }) {
  return (
    <div className="grid cols-4 mb" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card">
          <div className="skeleton-line w-60" style={{ marginBottom: 10 }} />
          <div className="skeleton-line w-40" style={{ height: 26 }} />
        </div>
      ))}
    </div>
  );
}

export function ErrorBox({ error, onRetry }: { error: string | null; onRetry?: () => void }) {
  if (!error) return null;
  const is429 = /\b429\b/.test(error) || /too many requests/i.test(error);
  return (
    <div className={`alert mb ${is429 ? 'warn' : 'error'}`} role="alert">
      <div className="row spread">
        <span>{error}</span>
        {onRetry && <button className="btn sm" onClick={onRetry}>{is429 ? 'Retry soon' : 'Retry'}</button>}
      </div>
    </div>
  );
}

export function Empty({ text = 'Nothing here yet.' }: { text?: string }) {
  return <div className="empty">{text}</div>;
}

const RISK_CLASS: Record<string, string> = { CRITICAL: 'crit', HIGH: 'bad', MEDIUM: 'warn', LOW: 'info', NONE: '' };
export function RiskBadge({ risk }: { risk?: string | null }) {
  if (!risk) return <span className="badge">—</span>;
  const up = String(risk).toUpperCase();
  return <span className={`badge ${RISK_CLASS[up] ?? ''}`}>{up}</span>;
}

export function StatusBadge({ status }: { status?: string | null }) {
  if (!status) return <span className="badge">—</span>;
  const s = String(status).toLowerCase();
  let cls = '';
  if (['active', 'healthy', 'ready', 'completed', 'complete', 'paid', 'approved', 'sent', 'enabled', 'success', 'up', 'closed'].includes(s)) cls = 'ok';
  else if (['suspended', 'revoked', 'expired', 'failed', 'error', 'rejected', 'cancelled', 'overdue', 'written_off', 'deleted', 'retired'].includes(s)) cls = 'bad';
  else if (['pending', 'processing', 'draft', 'pending_approval', 'partially_paid', 'running', 'queued'].includes(s)) cls = 'warn';
  else if (['degraded', 'circuit-open', 'unreachable'].includes(s)) cls = 'warn';
  return <span className={`badge ${cls}`}>{status}</span>;
}

export function JsonView({ data, title }: { data: unknown; title?: string }) {
  const renderStructured = () => {
    if (data === null || data === undefined) {
      return <div className="empty small" style={{ padding: 14 }}>No data available</div>;
    }
    if (Array.isArray(data)) {
      if (data.length === 0) {
        return <div className="empty small" style={{ padding: 14 }}>No records found</div>;
      }
      if (data.every((x) => x && typeof x === 'object' && !Array.isArray(x))) {
        const cols = Array.from(new Set(data.flatMap((x: any) => Object.keys(x)))).slice(0, 8);
        return <DataTable rows={data as any[]} columns={cols} />;
      }
      return (
        <div className="row wrap" style={{ gap: 6 }}>
          {data.map((item, idx) => (
            <span key={idx} className="badge mono">{fmtCell(item)}</span>
          ))}
        </div>
      );
    }
    if (typeof data === 'object') {
      const obj = data as Record<string, unknown>;
      const entries = Object.entries(obj);
      const arrayEntry = entries.find(([, val]) => Array.isArray(val));
      if (arrayEntry && entries.length <= 3) {
        const [arrKey, arrVal] = arrayEntry;
        const arr = arrVal as any[];
        if (arr.length === 0) {
          return <div className="empty small" style={{ padding: 14 }}>No {arrKey.replace(/_/g, ' ')} recorded yet</div>;
        }
        if (arr.every((x) => x && typeof x === 'object' && !Array.isArray(x))) {
          const cols = Array.from(new Set(arr.flatMap((x: any) => Object.keys(x)))).slice(0, 8);
          return <DataTable rows={arr} columns={cols} />;
        }
      }
      if (entries.length === 0) {
        return <div className="empty small" style={{ padding: 14 }}>No data configured</div>;
      }
      return (
        <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          <dl className="kv">
            {entries.map(([k, v]) => (
              <Fragment key={k}>
                <dt>{k.replace(/_/g, ' ')}</dt>
                <dd>
                  {typeof v === 'boolean' ? (
                    <span className={`badge ${v ? 'ok' : 'warn'}`}>{v ? 'Yes' : 'No'}</span>
                  ) : Array.isArray(v) ? (
                    v.length === 0 ? (
                      <span className="muted">None</span>
                    ) : (
                      <div className="row wrap" style={{ gap: 4 }}>
                        {v.slice(0, 8).map((item, idx) => (
                          <span key={idx} className="badge">{fmtCell(item)}</span>
                        ))}
                      </div>
                    )
                  ) : v && typeof v === 'object' ? (
                    Object.keys(v).length === 0 ? (
                      <span className="muted">None</span>
                    ) : Object.values(v as Record<string, unknown>).every((sv) => sv && typeof sv === 'object' && !Array.isArray(sv)) ? (
                      (() => {
                        const rows = Object.entries(v as Record<string, any>).map(([mk, mv]) => ({
                          metric: mk.replace(/_/g, ' '),
                          ...mv,
                        }));
                        const cols = Array.from(new Set(rows.flatMap((r) => Object.keys(r)))).slice(0, 6);
                        return <DataTable rows={rows} columns={cols} />;
                      })()
                    ) : (
                      <div className="grid cols-2" style={{ gap: 6 }}>
                        {Object.entries(v as Record<string, unknown>).slice(0, 8).map(([sk, sv]) => (
                          <div key={sk} style={{ padding: '4px 8px', borderRadius: 7, background: 'var(--surface)', border: '1px solid var(--border)', fontSize: 12 }}>
                            <span className="muted">{sk.replace(/_/g, ' ')}: </span>
                            <strong>{fmtCell(sv)}</strong>
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    <span>{fmtCell(v)}</span>
                  )}
                </dd>
              </Fragment>
            ))}
          </dl>
        </div>
      );
    }
    return <div className="small">{String(data)}</div>;
  };

  return (
    <div>
      {title && (
        <div className="row spread mb">
          <strong className="small">{title}</strong>
        </div>
      )}
      {renderStructured()}
    </div>
  );
}

export function fmtCell(v: unknown): string {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (Array.isArray(v)) return v.length === 0 ? 'None' : v.map((x) => fmtCell(x)).join(', ');
  if (typeof v === 'object') {
    const entries = Object.entries(v as Record<string, unknown>);
    if (entries.length === 0) return 'None';
    const s = entries.slice(0, 4).map(([k, val]) => `${k.replace(/_/g, ' ')}: ${fmtCell(val)}`).join(' · ');
    return s.length > 90 ? s.slice(0, 90) + '…' : s;
  }
  const s = String(v);
  return s.length > 110 ? s.slice(0, 110) + '…' : s;
}

export function DataTable({
  rows, columns, onRow, actions, rowKey,
}: {
  rows: any[];
  columns?: string[];
  onRow?: (row: any) => void;
  actions?: (row: any) => ReactNode;
  rowKey?: (row: any, i: number) => string;
}) {
  const cols = useMemo(() => {
    if (columns) return columns;
    const seen: string[] = [];
    for (const r of rows.slice(0, 30)) {
      if (r && typeof r === 'object') {
        for (const k of Object.keys(r)) {
          if (!seen.includes(k)) seen.push(k);
        }
      }
    }
    return seen.slice(0, 8);
  }, [rows, columns]);

  if (!rows.length) return <Empty text="No records returned by the gateway." />;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {cols.map((c) => <th key={c}>{c}</th>)}
            {actions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={rowKey ? rowKey(r, i) : i}
              className={onRow ? 'clickable' : ''}
              onClick={onRow ? () => onRow(r) : undefined}
              onKeyDown={onRow ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onRow(r); } } : undefined}
              tabIndex={onRow ? 0 : undefined}
              role={onRow ? 'button' : undefined}
              aria-label={onRow ? 'Open row details' : undefined}
            >
              {cols.map((c) => {
                const v = r?.[c];
                if (c.toLowerCase().includes('status')) return <td key={c}><StatusBadge status={v} /></td>;
                if (c.toLowerCase().includes('risk') && typeof v === 'string') return <td key={c}><RiskBadge risk={v} /></td>;
                if (c.toLowerCase().includes('tier')) return <td key={c}><span className="badge primary">{fmtCell(v)}</span></td>;
                if (c.toLowerCase().includes('key_string')) return <td key={c}><span className="mono">•••••• (issued once)</span></td>;
                return <td key={c} title={typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')}>{fmtCell(v)}</td>;
              })}
              {actions && <td onClick={(e) => e.stopPropagation()}>{actions(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ offset, pageSize, count, onChange }: { offset: number; pageSize: number; count: number; onChange: (o: number) => void }) {
  return (
    <div className="row mt" style={{ justifyContent: 'flex-end' }}>
      <button className="btn sm" disabled={offset === 0} onClick={() => onChange(Math.max(0, offset - pageSize))}>← Previous</button>
      <span className="small muted">Offset {offset} · {count} shown</span>
      <button className="btn sm" disabled={count < pageSize} onClick={() => onChange(offset + pageSize)}>Next →</button>
    </div>
  );
}

/* ---------------- modal ---------------- */
export function Modal({ open, title, sub, onClose, children, wide }: {
  open: boolean; title: string; sub?: string; onClose: () => void; children: ReactNode; wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={wide ? { width: 'min(980px, 100%)' } : undefined} role="dialog" aria-label={title}>
        <div className="row spread mb">
          <div>
            <h3>{title}</h3>
            {sub && <div className="muted small">{sub}</div>}
          </div>
          <button className="btn sm ghost icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, body, confirmLabel = 'Confirm', danger, onConfirm, onCancel, busy }: {
  open: boolean; title: string; body: ReactNode; confirmLabel?: string; danger?: boolean;
  onConfirm: () => void; onCancel: () => void; busy?: boolean;
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <div className="mb">{body}</div>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className={`btn ${danger ? 'danger' : 'primary'}`} onClick={onConfirm} disabled={busy}>
          {busy ? <span className="spinner" /> : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

/** One-time key material reveal — the gateway never returns key_string again. */
export function KeyReveal({ keyString, label = 'Issued key' }: { keyString?: string | null; label?: string }) {
  const { toast } = useToast();
  if (!keyString) return null;
  return (
    <div className="alert warn mb">
      <strong>{label} — shown only once.</strong> Copy it now and store it securely; it cannot be retrieved again.
      <div className="key-box mt" style={{ userSelect: 'all' }}>{keyString}</div>
      <div className="row mt">
        <button className="btn sm primary" onClick={() => { navigator.clipboard?.writeText(keyString); toast('Key copied to clipboard', 'ok'); }}>
          Copy key
        </button>
        <button className="btn sm" onClick={() => {
          const blob = new Blob([keyString], { type: 'text/plain' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'qirova-key.txt';
          a.click();
          URL.revokeObjectURL(a.href);
        }}>
          Download .txt
        </button>
      </div>
    </div>
  );
}

/* ---------------- form fields ---------------- */
export type FormValues = Record<string, any>;

export function TextField({ label, hint, value, onChange, required, placeholder, type = 'text', mono }: {
  label: string; hint?: string; value: any; onChange: (v: any) => void; required?: boolean; placeholder?: string; type?: string; mono?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}{required ? ' *' : ''} {hint && <span className="hint muted">— {hint}</span>}</span>
      <input type={type} className={mono ? 'mono' : undefined} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function NumberField({ label, hint, value, onChange, required, placeholder }: {
  label: string; hint?: string; value: any; onChange: (v: any) => void; required?: boolean; placeholder?: string;
}) {
  return (
    <label className="field">
      <span>{label}{required ? ' *' : ''} {hint && <span className="hint muted">— {hint}</span>}</span>
      <input type="number" step="any" value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />
    </label>
  );
}

export function SelectField({ label, hint, value, onChange, required, options, placeholder }: {
  label: string; hint?: string; value: any; onChange: (v: any) => void; required?: boolean; options: string[]; placeholder?: string;
}) {
  return (
    <label className="field">
      <span>{label}{required ? ' *' : ''} {hint && <span className="hint muted">— {hint}</span>}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder || 'Select…'}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

export function BoolField({ label, hint, value, onChange }: {
  label: string; hint?: string; value: any; onChange: (v: any) => void;
}) {
  return (
    <label className="checkbox">
      <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}{hint && <span className="muted"> — {hint}</span>}</span>
    </label>
  );
}

export function JsonField({ label, hint, value, onChange, required, rows = 3, placeholder }: {
  label: string; hint?: string; value: any; onChange: (v: any) => void; required?: boolean; rows?: number; placeholder?: string;
}) {
  const text = typeof value === 'string' ? value : value === undefined || value === null ? '' : JSON.stringify(value, null, 2);
  return (
    <label className="field">
      <span>{label}{required ? ' *' : ''} {hint && <span className="hint muted">— {hint}</span>}</span>
      <textarea className="code" rows={rows} value={text} placeholder={placeholder || '{}'} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function CodeField({ label, hint, value, onChange, required, rows = 9, placeholder }: {
  label: string; hint?: string; value: any; onChange: (v: any) => void; required?: boolean; rows?: number; placeholder?: string;
}) {
  return (
    <label className="field">
      <span>{label}{required ? ' *' : ''} {hint && <span className="hint muted">— {hint}</span>}</span>
      <textarea className="code" rows={rows} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
    </label>
  );
}

/* ---------------- schema-driven forms ---------------- */
export interface Collected {
  pathParams: Record<string, string>;
  query: Record<string, any>;
  body: any;
}

export function buildPath(path: string, pathParams: Record<string, string>): string {
  return path.replace(/\{([^}]+)\}/g, (_, name) => encodeURIComponent(pathParams[name] ?? `{${name}}`));
}

function initialForField(f: FieldDef | ParamDef): any {
  if (f.default !== undefined) return f.default;
  if (f.type === 'boolean') return false;
  if (f.type === 'enum') return '';
  return '';
}

function rawTemplate(ep: EndpointDef): string {
  const schemaName = ep.bodySchema || '';
  if (ep.body === 'array-json') {
    if (schemaName.includes('QARS')) return JSON.stringify([{ algorithm: 'RSA-2048', key_size: 2048, usage: 'key_exchange' }], null, 2);
    if (schemaName.includes('HNDL')) return JSON.stringify([{ algorithm: 'RSA-2048', shelf_life: 7 }], null, 2);
    if (schemaName.includes('Mosca')) return JSON.stringify([{ shelf_life_years: 10, migration_years: 3, qday_years: 12, algorithm: 'RSA-2048' }], null, 2);
    return '[]';
  }
  return '{}';
}

export function SchemaForm({
  endpoint, initial = {}, submitLabel = 'Run', busy, onSubmit, children,
}: {
  endpoint: EndpointDef;
  initial?: FormValues;
  submitLabel?: string;
  busy?: boolean;
  onSubmit: (c: Collected) => void | Promise<void>;
  children?: ReactNode;
}) {
  const seed = useCallback(() => {
    const v: FormValues = { ...initial };
    for (const p of endpoint.params) if (v[p.name] === undefined) v[p.name] = initialForField(p);
    if (Array.isArray(endpoint.body)) {
      for (const f of endpoint.body) if (v[f.name] === undefined) v[f.name] = initialForField(f);
    } else if (endpoint.body === 'raw-json' || endpoint.body === 'array-json') {
      if (v.__raw === undefined) v.__raw = rawTemplate(endpoint);
    }
    return v;
  }, [endpoint, initial]);

  const [values, setValues] = useState<FormValues>(seed);
  const [formError, setFormError] = useState<string | null>(null);
  const seedKeyRef = useRef<string>('');
  useEffect(() => {
    const key = `${endpoint.id}|${JSON.stringify(initial)}`;
    if (seedKeyRef.current !== key) {
      seedKeyRef.current = key;
      setValues(seed());
    }
  }, [seed, endpoint.id, initial]);

  const set = (name: string, v: any) => setValues((old) => ({ ...old, [name]: v }));

  const renderField = (f: FieldDef | ParamDef, key: string) => {
    const val = values[f.name];
    if (f.enum && f.enum.length) {
      return <SelectField key={key} label={f.name} required={f.required} value={val} onChange={(v) => set(f.name, v)} options={f.enum} />;
    }
    if (f.type === 'boolean') return <BoolField key={key} label={f.name} value={val} onChange={(v) => set(f.name, v)} />;
    if (f.type === 'number') return <NumberField key={key} label={f.name} required={f.required} value={val} onChange={(v) => set(f.name, v)} />;
    if (f.type === 'json') return <JsonField key={key} label={f.name} required={f.required} hint="JSON" value={val} onChange={(v) => set(f.name, v)} />;
    const looksLikeCode = /code|snippet|prompt|query|source/i.test(f.name) && endpoint.path.includes('scan');
    if (looksLikeCode) return <CodeField key={key} label={f.name} required={f.required} value={val} onChange={(v) => set(f.name, v)} rows={6} />;
    return <TextField key={key} label={f.name} required={f.required} value={val} onChange={(v) => set(f.name, v)} mono={/id$|_id$/.test(f.name)} />;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const pathParams: Record<string, string> = {};
    const query: Record<string, any> = {};
    const missing: string[] = [];
    for (const p of endpoint.params) {
      const v = values[p.name];
      const empty = v === '' || v === undefined || v === null;
      if (p.in === 'path') {
        if (empty && p.required) missing.push(p.name);
        pathParams[p.name] = String(v ?? '');
      } else if (!empty) {
        query[p.name] = v;
      }
    }
    let body: any = undefined;
    try {
      if (Array.isArray(endpoint.body)) {
        body = {};
        for (const f of endpoint.body) {
          const v = values[f.name];
          const empty = v === '' || v === undefined || v === null;
          if (empty) {
            if (f.required) missing.push(f.name);
            continue;
          }
          if (f.type === 'json') body[f.name] = typeof v === 'string' ? JSON.parse(v) : v;
          else body[f.name] = v;
        }
        if (!Object.keys(body).length && !['GET', 'DELETE'].includes(endpoint.method)) body = {};
      } else if (endpoint.body === 'raw-json' || endpoint.body === 'array-json') {
        const raw = String(values.__raw ?? '{}').trim();
        body = raw ? JSON.parse(raw) : {};
      }
    } catch (err) {
      setFormError(`Invalid JSON in a field: ${(err as Error).message}`);
      return;
    }
    if (missing.length) {
      setFormError(`Required: ${missing.join(', ')}`);
      return;
    }
    onSubmit({ pathParams, query, body });
  };

  const pathParamsDef = endpoint.params.filter((p) => p.in === 'path');
  const queryParamsDef = endpoint.params.filter((p) => p.in === 'query');

  return (
    <form onSubmit={handleSubmit}>
      {formError && <div className="alert error mb">{formError}</div>}
      {pathParamsDef.length > 0 && (
        <>
          <div className="stat-label mb">Target parameters</div>
          <div className="form-grid">{pathParamsDef.map((p, i) => renderField(p, `p-${p.name}-${i}`))}</div>
        </>
      )}
      {queryParamsDef.length > 0 && (
        <>
          <div className="stat-label mb">Options &amp; filters</div>
          <div className="form-grid">{queryParamsDef.map((p, i) => renderField(p, `q-${p.name}-${i}`))}</div>
        </>
      )}
      {Array.isArray(endpoint.body) && endpoint.body.length > 0 && (
        <>
          <div className="stat-label mb">Parameters</div>
          <div className="form-grid">{endpoint.body.map((f, i) => renderField(f, `b-${f.name}-${i}`))}</div>
        </>
      )}
      {(endpoint.body === 'raw-json' || endpoint.body === 'array-json') && (
        <JsonField
          label={endpoint.body === 'array-json' ? 'Input list (JSON)' : 'Input payload (JSON)'}
          required
          rows={endpoint.body === 'array-json' ? 7 : 5}
          value={values.__raw ?? ''}
          onChange={(v) => set('__raw', v)}
        />
      )}
      {children}
      <div className="row mt">
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? <span className="spinner" /> : submitLabel}
        </button>
      </div>
    </form>
  );
}

function isDownloadEndpoint(ep: EndpointDef): boolean {
  return /\/cbom$|\/export\/csv|\/report/.test(ep.path);
}

export function EndpointRunner({ endpoint, initial, defaultOpen }: { endpoint: EndpointDef; initial?: FormValues; defaultOpen?: boolean }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const lastCollected = useRef<Collected | null>(null);
  const download = isDownloadEndpoint(endpoint);

  const run = async (c: Collected) => {
    lastCollected.current = c;
    setBusy(true);
    setError(null);
    const t0 = performance.now();
    try {
      const path = buildPath(endpoint.path, c.pathParams);
      if (download) {
        const fname = endpoint.path.includes('cbom') ? 'cbom.json' : endpoint.path.includes('csv') ? 'findings.csv' : 'report';
        await downloadFile(endpoint.method, path, fname, { query: c.query, body: c.body });
        setResult({ downloaded: fname });
        toast(`Downloaded ${fname}`, 'ok');
      } else {
        const data = await api.request(endpoint.method, path, { query: c.query, body: c.body });
        setResult(data);
      }
    } catch (e) {
      if (e instanceof ApiError) setError(e.message);
      else setError(e instanceof Error ? e.message : 'Request failed');
    } finally {
      setElapsed(Math.round(performance.now() - t0));
      setBusy(false);
    }
  };

  const actionLabel = download ? 'Download' : endpoint.method === 'GET' ? 'View' : endpoint.method === 'DELETE' ? 'Remove' : endpoint.method === 'PATCH' || endpoint.method === 'PUT' ? 'Update' : 'Run';
  const actionTone = endpoint.method === 'GET' ? 'cyan' : endpoint.method === 'DELETE' ? 'bad' : endpoint.method === 'POST' ? 'purple' : 'primary';

  return (
    <details className="endpoint-box" open={defaultOpen}>
      <summary>
        <span className={`badge ${actionTone}`}>{actionLabel}</span>
        <span style={{ fontWeight: 650 }}>{endpoint.title}</span>
        {download && <span className="badge info">file download</span>}
      </summary>
      <div className="endpoint-body">
        {endpoint.description && endpoint.description !== endpoint.title && <p className="section-sub">{endpoint.description}</p>}
        <SchemaForm endpoint={endpoint} initial={initial} busy={busy} submitLabel={download ? 'Download' : 'Run'} onSubmit={run} />
        {busy && <div className="mt"><Loading label="Loading…" /></div>}
        {error && <div className="alert error mt">{error}</div>}
        {result !== null && !busy && (
          <div className="mt">
            <div className="row mb">
              <strong className="small">Response</strong>
              {elapsed !== null && <span className="badge mono">{elapsed} ms</span>}
              {lastCollected.current && download && (
                <button className="btn sm" onClick={() => run(lastCollected.current!)}>Download again</button>
              )}
            </div>
            <JsonView data={result} />
          </div>
        )}
      </div>
    </details>
  );
}

export function PageHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb">
      <h1 style={{ margin: '0 0 4px', fontSize: 22, letterSpacing: '-.02em' }}>{title}</h1>
      {sub && <p className="muted" style={{ margin: 0, maxWidth: 860 }}>{sub}</p>}
    </div>
  );
}

export function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={active === t.id} className={`tab ${active === t.id ? 'active' : ''}`} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
