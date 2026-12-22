import { useMemo, useState } from 'react';
import { useAuth, tierLabel } from '../auth/session';
import { parseKeyString, getBaseUrl, setBaseUrl, api } from '../api/client';
import type { Role } from '../api/endpoints';
import { useAsync, ErrorBox } from '../components/ui';

const TIER_BADGE: Record<Role, string> = { SUPER_ADMIN: 'purple', COMPANY_ADMIN: 'primary', DEVELOPER: 'cyan' };

export default function LoginPage() {
  const { login } = useAuth();
  const [key, setKey] = useState('');
  const [tierOverride, setTierOverride] = useState<string>('auto');
  const [base, setBase] = useState(getBaseUrl());
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Super Admin password login: POST /api/v1/auth/login exchanges the bootstrap
  // username/password for a freshly minted Super Admin PQC key (shown once).
  const [mode, setMode] = useState<'password' | 'key'>('password');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [generated, setGenerated] = useState<{ apiKey: string; keyId: string | null; expiresAt: string | null; username: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseKeyString(key.trim()), [key]);
  const health = useAsync(() => api.get('/healthz', { unauthenticated: true, noTenant: true }), []);

  const onBaseApply = () => {
    setBaseUrl(base);
    health.reload();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      setBaseUrl(base);
      await login(key, tierOverride === 'auto' ? undefined : (tierOverride as Role));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (m: 'password' | 'key') => {
    setMode(m);
    setError(null);
  };

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      setBaseUrl(base);
      const resp = await api.post(
        '/api/v1/auth/login',
        { username: username.trim(), password },
        { unauthenticated: true, noTenant: true },
      );
      const apiKey = resp?.api_key || resp?.access_token;
      if (!apiKey) throw new Error('Gateway responded without a key. Please try again.');
      setGenerated({
        apiKey,
        keyId: resp.key_id ?? null,
        expiresAt: resp.expires_at ?? null,
        username: resp.username || username.trim(),
      });
      setCopied(false);
      setPassword('');
    } catch (err) {
      const st = (err as { status?: number })?.status;
      if (st === 429) setError('Too many failed login attempts — wait a few minutes, then try again.');
      else if (st === 404) setError('This gateway does not have POST /api/v1/auth/login yet — update/redeploy the backend (super-admin password login, commit 0d38648+) or use the PQC key tab.');
      else setError(err instanceof Error ? err.message : 'Super Admin login failed');
    } finally {
      setBusy(false);
    }
  };

  const copyGenerated = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated.apiKey);
      setCopied(true);
    } catch {
      const el = document.getElementById('generatedKey') as HTMLTextAreaElement | null;
      if (el) { el.focus(); el.select(); document.execCommand('copy'); setCopied(true); }
    }
  };

  const continueWithGenerated = async () => {
    if (!generated) return;
    setError(null);
    setBusy(true);
    try {
      await login(generated.apiKey, 'SUPER_ADMIN');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start session with the generated key');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="row mb">
          <svg width="40" height="40" viewBox="0 0 64 64" aria-hidden>
            <defs>
              <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#615fff" /><stop offset="55%" stopColor="#863bff" /><stop offset="100%" stopColor="#00b8db" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="14" fill="#0b1f33" />
            <path d="M32 8 L54 20 V44 L32 56 L10 44 V20 Z" fill="none" stroke="url(#lg)" strokeWidth="4" strokeLinejoin="round" />
            <path d="M24 26 a10 10 0 1 0 14 11" fill="none" stroke="url(#lg)" strokeWidth="5" strokeLinecap="round" />
          </svg>
          <div>
            <div style={{ fontWeight: 800, letterSpacing: '.14em', fontSize: 19 }}>QIROVA</div>
            <div className="small muted">ECDAT BUSINESS DASHBOARD</div>
          </div>
        </div>

        <h1 style={{ margin: '6px 0 6px', fontSize: 24, letterSpacing: '-.02em' }}>
          Quantum-safe operations, <span className="grad-text">one console.</span>
        </h1>
        <p className="muted" style={{ marginTop: 0 }}>
          <strong>Super Admins</strong> can sign in with the bootstrap username/password — the gateway
          generates a fresh Super Admin PQC key and shows it once. Everyone else signs in with an
          existing PQC key. Super Admins manage companies, plans and platform billing; Company Admins
          manage developers, limits, features and company billing; Developers access their own usage
          and the full PQC toolkit.
        </p>

        <div className="row mb">
          <span className={`pulse-dot ${health.loading ? 'unknown' : health.error ? 'down' : ''}`} />
          <span className="small muted">
            {health.loading ? 'Checking gateway…' : health.error ? `Gateway unreachable (${getBaseUrl() || 'same-origin proxy'}) — start the backend / Vite proxy.` : 'Gateway reachable'}
          </span>
          {health.data && <span className="badge ok">{String((health.data as any).status || 'healthy')}</span>}
        </div>

        <ErrorBox error={error} />

        {generated && (
          <div className="alert ok mb">
            <div style={{ fontWeight: 700, marginBottom: 6 }}>✅ Super Admin key generated — shown only once</div>
            <p className="small" style={{ marginTop: 0 }}>
              Signed in as <span className="mono">{generated.username}</span>. Save this key now —
              password manager, or VS Code → QIROVA Settings → API Keys. It stays valid until it
              expires or is revoked; each password login mints a new key and old ones keep working.
            </p>
            <textarea
              id="generatedKey" className="code" rows={4} readOnly spellCheck={false}
              value={generated.apiKey} onFocus={(e) => e.target.select()}
            />
            <div className="row wrap mt">
              <button type="button" className="btn sm" onClick={copyGenerated}>{copied ? 'Copied ✓' : 'Copy key'}</button>
              {generated.keyId && <span className="badge mono">key: {generated.keyId.slice(0, 18)}{generated.keyId.length > 18 ? '…' : ''}</span>}
              {generated.expiresAt && <span className="badge">expires {new Date(generated.expiresAt).toLocaleDateString()}</span>}
            </div>
            <button type="button" className="btn primary" style={{ width: '100%', marginTop: 10, padding: '11px 16px' }} disabled={busy} onClick={continueWithGenerated}>
              {busy ? <span className="spinner" /> : 'Continue to Super Admin console'}
            </button>
            <button type="button" className="btn ghost sm" style={{ marginTop: 6 }} onClick={() => { setGenerated(null); setCopied(false); }}>
              Back
            </button>
          </div>
        )}

        {!generated && (
          <>
            <div className="row mb wrap">
              <button type="button" className={`btn sm ${mode === 'password' ? 'primary' : 'ghost'}`} onClick={() => switchMode('password')}>
                🔐 Super Admin password
              </button>
              <button type="button" className={`btn sm ${mode === 'key' ? 'primary' : 'ghost'}`} onClick={() => switchMode('key')}>
                I have a PQC key
              </button>
            </div>

            {mode === 'password' && (
              <form onSubmit={submitPassword}>
                <label className="field">
                  <span>Super Admin username</span>
                  <input type="text" value={username} autoComplete="username" spellCheck={false} placeholder="e.g. QirovaTech@admin" onChange={(e) => setUsername(e.target.value)} />
                </label>
                <label className="field">
                  <span>Password</span>
                  <div className="row">
                    <input
                      style={{ flex: 1 }} type={showPw ? 'text' : 'password'} value={password}
                      autoComplete="current-password" onChange={(e) => setPassword(e.target.value)}
                    />
                    <button type="button" className="btn ghost sm" onClick={() => setShowPw((s) => !s)}>{showPw ? 'Hide' : 'Show'}</button>
                  </div>
                </label>
                <p className="small muted">
                  The gateway verifies these credentials and mints a fresh Super Admin PQC key
                  (<span className="mono">qirova_v1.S.…</span>), returned once. Wrong credentials get a generic
                  “Invalid credentials”; repeated failures are rate-limited (429).
                </p>
                <button type="submit" className="btn primary" style={{ width: '100%', padding: '11px 16px' }} disabled={busy || !username.trim() || !password}>
                  {busy ? <span className="spinner" /> : 'Sign in & generate key'}
                </button>
              </form>
            )}

            {mode === 'key' && (
        <form onSubmit={submit}>
          <label className="field">
            <span>PQC key string *</span>
            <textarea
              className="code" rows={4} value={key} spellCheck={false}
              placeholder="qirova_v1.S.… or qirova_v1.C.… or qirova_v1.D.…"
              onChange={(e) => setKey(e.target.value)}
            />
          </label>

          {key.trim() && (
            <div className="row wrap mb">
              {parsed ? (
                <>
                  <span className={`badge ${TIER_BADGE[parsed.tier]}`}>{tierLabel(parsed.tier)}</span>
                  {parsed.companyId && <span className="badge mono">company: {parsed.companyId.slice(0, 18)}{parsed.companyId.length > 18 ? '…' : ''}</span>}
                  {parsed.keyId && <span className="badge mono">key: {parsed.keyId.slice(0, 18)}{parsed.keyId.length > 18 ? '…' : ''}</span>}
                </>
              ) : (
                <span className="badge warn">Format not recognised — the gateway will be the judge. Expected <span className="mono">qirova_v1.&lt;S|C|D&gt;.…</span> (8 segments).</span>
              )}
            </div>
          )}

          <label className="field">
            <span>Key tier {parsed ? <span className="hint muted">— auto-detected {tierOverride === 'auto' ? '' : '(override active)'}</span> : ''}</span>
            <select value={tierOverride} onChange={(e) => setTierOverride(e.target.value)}>
              <option value="auto">Auto-detect from key {parsed ? `(${tierLabel(parsed.tier)})` : ''}</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="COMPANY_ADMIN">Company Admin</option>
              <option value="DEVELOPER">Developer</option>
            </select>
          </label>

          {/* Connection settings are shared below both login modes. */}

          <button type="submit" className="btn primary" style={{ width: '100%', padding: '11px 16px' }} disabled={busy || !key.trim()}>
            {busy ? <span className="spinner" /> : 'Sign in with PQC key'}
          </button>
        </form>
            )}
          </>
        )}

        <button type="button" className="btn ghost sm mb mt" onClick={() => setShowAdvanced((s) => !s)}>
          {showAdvanced ? 'Hide' : 'Show'} connection settings
        </button>
        {showAdvanced && (
          <div className="alert info mb">
            <label className="field" style={{ marginBottom: 6 }}>
              <span>Backend base URL (blank = same-origin Vite proxy → http://192.168.1.43:8000)</span>
              <input type="url" value={base} placeholder="http://192.168.1.43:8000" onChange={(e) => setBase(e.target.value)} />
            </label>
            <div className="small muted mb">
              Direct cross-origin calls are rejected by this gateway (auth runs before CORS), so the
              same-origin proxy is strongly recommended. <button type="button" className="btn sm" onClick={onBaseApply}>Apply &amp; re-check</button>
            </div>
          </div>
        )}

        <p className="small muted mt">
          The key is verified against the gateway and kept only in this tab&apos;s session storage.
          Super Admins: use the password tab — the gateway generates your key at login (shown once).
          That same key also works in the VS Code extension (QIROVA Settings → API Keys).
          Otherwise, a Super Admin issues Company keys (<span className="mono">POST /api/v1/admin/companies/…/keys</span>);
          a Company Admin issues Developer keys. Keys are shown once at issuance — store them safely.
          <br /><br />
          <strong>Note:</strong> The default Super Admin username is <span className="mono">QirovaTech@admin</span> (configurable via <span className="mono">ECDAT_SUPER_ADMIN_USERNAME</span> env var).
        </p>
      </div>
    </div>
  );
}
