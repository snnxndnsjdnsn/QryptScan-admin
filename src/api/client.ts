import type { Role } from './endpoints';
import { BACKEND_ORIGIN } from './config';

export { BACKEND_ORIGIN };

/**
 * ECDAT gateway client.
 *
 * Auth: every authenticated call sends the PQC key as `X-API-Key`
 * (also accepted as `Authorization: Bearer <key>` by the gateway).
 *
 * Transport: by default requests are relative (same-origin) and reach the
 * gateway through the Vite dev/preview proxy — required because the gateway's
 * auth middleware rejects CORS preflights with 401 before CORSMiddleware runs
 * (see README). Setting a base URL in Settings switches to direct calls.
 *
 * Tenant context (docs + gateway/routers/company.py `get_company_id`):
 *  - COMPANY_ADMIN acts on its own company (key owner_id) — no parameter.
 *  - SUPER_ADMIN must pass ?company_id= on company-scoped routes
 *    (/api/v1/companies/*, /api/v1/company/billing/*) — injected automatically
 *    from the "Acting company" selector, when set.
 *  - COMPANY_ADMIN / SUPER_ADMIN must pass ?developer_id= on developer-scoped
 *    routes (/api/v1/developers/*, /api/v1/developer/billing/*) — injected
 *    from the "Acting developer" selector. DEVELOPER keys are self-scoped.
 */

export interface Session {
  key: string;
  tier: Role;
  /** company segment parsed from the key string (display/UX only). */
  companyId: string | null;
  keyId: string | null;
}

const SESSION_KEY = 'qirova_dash_session';
const BASE_KEY = 'qirova_dash_base';
const ACTING_COMPANY_KEY = 'qirova_acting_company';
const ACTING_DEVELOPER_KEY = 'qirova_acting_developer';

export class ApiError extends Error {
  status: number;
  payload: unknown;
  constructor(status: number, message: string, payload?: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

/** A fetch() was cancelled on purpose (component unmount / superseded request). */
export class RequestAbortedError extends Error {
  constructor() {
    super('Request aborted');
    this.name = 'RequestAbortedError';
  }
}

/** Parse `qirova_v1.<S|C|D>.<company_id>.<key_id>.<cipher>.<nonce>.<tag>.<sig>` (8 dot segments). */
export function parseKeyString(key: string): { tier: Role; companyId: string | null; keyId: string | null } | null {
  const parts = key.trim().split('.');
  if (parts.length !== 8 || parts[0] !== 'qirova_v1') return null;
  const tierMap: Record<string, Role> = { S: 'SUPER_ADMIN', C: 'COMPANY_ADMIN', D: 'DEVELOPER' };
  const tier = tierMap[parts[1]];
  if (!tier) return null;
  return { tier, companyId: parts[2] || null, keyId: parts[3] || null };
}

export function loadSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

/** Read-only key preview for UI (Settings, Shell) — never returns the full key. */
export function maskKey(key: string, visibleHead = 18, visibleTail = 6): string {
  if (!key) return '';
  if (key.length <= visibleHead + visibleTail + 3) return `${key.slice(0, 4)}••••${key.slice(-4)}`;
  return `${key.slice(0, visibleHead)}…${key.slice(-visibleTail)}`;
}

export function saveSession(s: Session | null) {
  if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else sessionStorage.removeItem(SESSION_KEY);
}

export function getBaseUrl(): string {
  try {
    return (localStorage.getItem(BASE_KEY) || '').replace(/\/$/, '');
  } catch {
    return '';
  }
}

export function setBaseUrl(v: string) {
  try {
    if (v.trim()) localStorage.setItem(BASE_KEY, v.trim().replace(/\/$/, ''));
    else localStorage.removeItem(BASE_KEY);
  } catch { /* private mode */ }
}

export function getActingCompany(): string {
  try { return localStorage.getItem(ACTING_COMPANY_KEY) || ''; } catch { return ''; }
}
export function setActingCompany(v: string) {
  try {
    if (v) localStorage.setItem(ACTING_COMPANY_KEY, v);
    else localStorage.removeItem(ACTING_COMPANY_KEY);
  } catch { /* ignore */ }
}
export function getActingDeveloper(): string {
  try { return localStorage.getItem(ACTING_DEVELOPER_KEY) || ''; } catch { return ''; }
}
export function setActingDeveloper(v: string) {
  try {
    if (v) localStorage.setItem(ACTING_DEVELOPER_KEY, v);
    else localStorage.removeItem(ACTING_DEVELOPER_KEY);
  } catch { /* ignore */ }
}

function errorMessage(status: number, payload: unknown): string {
  if (payload && typeof payload === 'object') {
    const p = payload as Record<string, unknown>;
    const err = p.error as Record<string, unknown> | undefined;
    if (err?.message) return `${err.message} (${status})`;
    if (typeof p.detail === 'string') return `${p.detail} (${status})`;
    if (Array.isArray(p.detail)) {
      const msgs = p.detail.map((d: any) => {
        const loc = Array.isArray(d?.loc) ? d.loc.join('.') : '';
        return loc ? `${loc}: ${d?.msg || ''}` : String(d?.msg || d);
      });
      return `Validation error (${status}): ${msgs.join('; ')}`;
    }
    if (typeof p.message === 'string') return `${p.message} (${status})`;
  }
  return `Request failed (${status})`;
}

export interface RequestOpts {
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  /** Skip X-API-Key header (health/root probes). */
  unauthenticated?: boolean;
  /** Do not inject tenant query params. */
  noTenant?: boolean;
  signal?: AbortSignal;
}

function isCompanyScoped(path: string) {
  return path.startsWith('/api/v1/companies/') || path.startsWith('/api/v1/company/billing/');
}
function isDeveloperScoped(path: string) {
  return path.startsWith('/api/v1/developers/') || path.startsWith('/api/v1/developer/billing/');
}

/** Surface rate-limit responses with actionable guidance instead of raw JSON. */
function rateLimitMessage(retryAfter: string | null): string {
  const wait = retryAfter ? ` Retry after ${retryAfter}s.` : '';
  return `Rate limited (429) — too many requests to the gateway. Wait a moment and retry.${wait}`;
}

/**
 * Shared request builder — the single place that resolves the final URL
 * (base + path + cleaned query + injected tenant context), headers and body.
 * Used by both `request()` and `downloadFile()` so they can never drift apart.
 */
function buildRequest(method: string, path: string, opts: RequestOpts = {}): { url: string; headers: Record<string, string>; bodyStr: string | undefined } {
  const session = loadSession();
  const query: Record<string, string> = {};
  for (const [k, v] of Object.entries(opts.query || {})) {
    if (v !== undefined && v !== null && v !== '') query[k] = String(v);
  }
  if (session && !opts.noTenant && !opts.unauthenticated) {
    if (session.tier === 'SUPER_ADMIN' && isCompanyScoped(path) && !query.company_id) {
      const c = getActingCompany();
      if (c) query.company_id = c;
    }
    if (
      (session.tier === 'COMPANY_ADMIN' || session.tier === 'SUPER_ADMIN') &&
      isDeveloperScoped(path) &&
      !query.developer_id
    ) {
      const d = getActingDeveloper();
      if (d) query.developer_id = d;
    }
  }
  const qs = new URLSearchParams(query).toString();
  const url = `${getBaseUrl()}${path}${qs ? `?${qs}` : ''}`;
  const headers: Record<string, string> = {};
  if (session && !opts.unauthenticated) headers['X-API-Key'] = session.key;
  let bodyStr: string | undefined;
  if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    bodyStr = JSON.stringify(opts.body);
  }
  return { url, headers, bodyStr };
}

/** Parse a fetch failure (network/CORS/abort) into a user-facing error. */
function networkError(e: unknown): Error {
  if (e instanceof DOMException && e.name === 'AbortError') return new RequestAbortedError();
  return new ApiError(0, `Network error — cannot reach gateway at "${getBaseUrl() || window.location.origin}". Is the backend (${BACKEND_ORIGIN}) up and the Vite proxy running? (${(e as Error).message})`);
}

export async function request<T = any>(method: string, path: string, opts: RequestOpts = {}): Promise<T> {
  const { url, headers, bodyStr } = buildRequest(method, path, opts);
  let res: Response;
  try {
    res = await fetch(url, { method, headers, body: bodyStr, signal: opts.signal });
  } catch (e) {
    throw networkError(e);
  }
  if (res.status === 429) {
    const text = await res.text();
    let payload: unknown = null;
    try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }
    throw new ApiError(429, rateLimitMessage(res.headers.get('Retry-After')), payload);
  }
  const text = await res.text();
  let payload: unknown = null;
  try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }
  if (!res.ok) throw new ApiError(res.status, errorMessage(res.status, payload), payload);
  if (res.status === 204 || text === '') return null as T;
  return payload as T;
}

/** Fetch a file/blob (CBOM, CSV, PDF report…) with auth header, then trigger a browser download. */
export async function downloadFile(method: string, path: string, filename: string, opts: RequestOpts = {}) {
  const { url, headers, bodyStr } = buildRequest(method, path, opts);
  let res: Response;
  try {
    res = await fetch(url, { method, headers, body: bodyStr, signal: opts.signal });
  } catch (e) {
    throw networkError(e);
  }
  if (!res.ok) {
    const text = await res.text();
    let payload: unknown = null;
    try { payload = JSON.parse(text); } catch { payload = text; }
    throw new ApiError(res.status, res.status === 429 ? rateLimitMessage(res.headers.get('Retry-After')) : errorMessage(res.status, payload), payload);
  }
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/** Verify a candidate key against a cheap tier-appropriate endpoint. Returns the detected tier. */
export async function verifyKey(key: string, tierHint: Role): Promise<void> {
  const probe: Record<Role, string> = {
    SUPER_ADMIN: '/api/v1/admin/analytics/global',
    COMPANY_ADMIN: '/api/v1/companies/dashboard',
    DEVELOPER: '/api/v1/developers/profile',
  };
  const headers = { 'X-API-Key': key.trim() };
  const res = await fetch(`${getBaseUrl()}${probe[tierHint]}`, { headers });
  if (res.status === 401 || res.status === 403) {
    const text = await res.text().catch(() => '');
    let detail = '';
    try { detail = (JSON.parse(text) as any)?.detail || ''; } catch { /* ignore */ }
    throw new ApiError(res.status, `Gateway rejected this key (${res.status}${detail ? `: ${detail}` : ''}). Check the key is complete and active.`);
  }
  if (!res.ok && res.status !== 400) {
    // 400 can mean "tenant context required" for SUPER_ADMIN — the key itself authenticated.
    throw new ApiError(res.status, `Unexpected response while verifying key (${res.status}).`);
  }
}

/** Read a File as base64 (without data: prefix) — for binary/APK/pipeline-upload scans. */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result || '');
      resolve(s.includes(',') ? s.split(',').pop() || '' : s);
    };
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

export const api = {
  request: <T = any>(method: string, path: string, opts?: RequestOpts) => request<T>(method, path, opts),
  get: <T = any>(path: string, opts?: RequestOpts) => request<T>('GET', path, opts),
  post: <T = any>(path: string, body?: unknown, opts?: RequestOpts) => request<T>('POST', path, { ...opts, body }),
  patch: <T = any>(path: string, body?: unknown, opts?: RequestOpts) => request<T>('PATCH', path, { ...opts, body }),
  put: <T = any>(path: string, body?: unknown, opts?: RequestOpts) => request<T>('PUT', path, { ...opts, body }),
  delete: <T = any>(path: string, opts?: RequestOpts) => request<T>('DELETE', path, opts),
};
