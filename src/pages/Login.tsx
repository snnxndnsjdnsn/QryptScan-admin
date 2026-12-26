import { useMemo, useState } from 'react';
import { useAuth, tierLabel } from '../auth/session';
import { parseKeyString, getBaseUrl, setBaseUrl, api } from '../api/client';
import type { Role } from '../api/endpoints';
import { useAsync, ErrorBox } from '../components/ui';

const TIER_BADGE: Record<Role, string> = { SUPER_ADMIN: 'purple', COMPANY_ADMIN: 'primary', DEVELOPER: 'cyan' };

export interface LoginPageProps {
  consoleScope?: 'both' | 'super' | 'company';
}

export default function LoginPage({ consoleScope = 'both' }: LoginPageProps) {
  const { login } = useAuth();
  const [key, setKey] = useState('');
  const [tierOverride, setTierOverride] = useState<string>('auto');
  const [base, setBase] = useState(getBaseUrl());
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [busySuper, setBusySuper] = useState(false);
  const [busyCompany, setBusyCompany] = useState(false);
  const [superError, setSuperError] = useState<string | null>(null);
  const [companyError, setCompanyError] = useState<string | null>(null);

  const [username, setUsername] = useState('QirovaTech@admin');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const parsed = useMemo(() => parseKeyString(key.trim()), [key]);
  const health = useAsync(() => api.get('/healthz', { unauthenticated: true, noTenant: true }), []);

  const onBaseApply = () => {
    setBaseUrl(base);
    health.reload();
  };

  const submitCompanyKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setCompanyError(null);
    setBusyCompany(true);
    try {
      setBaseUrl(base);
      await login(key, tierOverride === 'auto' ? undefined : (tierOverride as Role));
    } catch (err) {
      setCompanyError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setBusyCompany(false);
    }
  };

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuperError(null);
    setBusySuper(true);
    try {
      setBaseUrl(base);
      const resp = await api.post(
        '/api/v1/auth/login',
        { username: username.trim(), password },
        { unauthenticated: true, noTenant: true },
      );
      const apiKey = resp?.api_key || resp?.access_token;
      if (!apiKey) throw new Error('Gateway responded without a key. Please try again.');
      setPassword('');
      await login(apiKey, 'SUPER_ADMIN');
    } catch (err) {
      const st = (err as { status?: number })?.status;
      if (st === 429) setSuperError('Too many failed login attempts — wait a few minutes, then try again.');
      else if (st === 404) setSuperError('This gateway does not have POST /api/v1/auth/login yet.');
      else setSuperError(err instanceof Error ? err.message : 'Super Admin login failed');
    } finally {
      setBusySuper(false);
    }
  };

  const showSuper = consoleScope === 'both' || consoleScope === 'super';
  const showCompany = consoleScope === 'both' || consoleScope === 'company';
  const maxWidth = consoleScope === 'both' ? 960 : 480;

  return (
    <div className="login-wrap">
      <div style={{ width: `min(${maxWidth}px, 100%)` }}>
        <div className="row spread wrap mb" style={{ gap: 12 }}>
          <div className="row" style={{ gap: 12 }}>
            <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true">
              <defs>
                <linearGradient id="qlg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#615fff" />
                  <stop offset="50%" stopColor="#863bff" />
                  <stop offset="100%" stopColor="#00b8db" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" rx="16" fill="#17171c" stroke="#34343f" />
              <polygon points="32,12 50,22 50,42 32,52 14,42 14,22" fill="none" stroke="url(#qlg)" strokeWidth="4.5" strokeLinejoin="round" />
              <circle cx="32" cy="32" r="6.5" fill="url(#qlg)" />
            </svg>
            <div>
              <div style={{ fontWeight: 800, letterSpacing: '0.12em', fontSize: 18 }}>QIROVA</div>
              <div className="muted" style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase' }}>ECDAT Business Dashboard</div>
            </div>
          </div>

          <div className="row wrap" style={{ gap: 8 }}>
            <span className="row" style={{ gap: 6, fontSize: 12 }}>
              <span className={`pulse-dot ${health.error ? 'down' : health.data ? '' : 'unknown'}`} />
              {health.data ? <span className="badge ok">Gateway healthy</span> : health.error ? <span className="badge bad">Gateway unreachable</span> : <span className="badge">Checking…</span>}
            </span>
            {consoleScope === 'super' && <a className="btn sm" href="/company-admin.html">Company Login →</a>}
            {consoleScope === 'company' && <a className="btn sm" href="/super-admin.html">Super Admin Login →</a>}
          </div>
        </div>

        <div className={consoleScope === 'both' ? 'grid cols-2' : 'grid'} style={{ gap: 18 }}>
          {showSuper && (
            <div className="login-card" style={{ width: '100%' }}>
              <div className="row spread mb">
                <span className="badge purple">Super Admin</span>
                <a className="small muted" href="/super-admin.html">/super-admin.html</a>
              </div>
              <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>
                Super Admin <span className="grad-text">Sign In</span>
              </h2>
              <p className="muted small" style={{ marginTop: 0 }}>
                Sign in with your Super Admin username/email and password to manage companies, plans, and platform billing.
              </p>

              {superError && <ErrorBox error={superError} />}

              <form onSubmit={submitPassword}>
                  <label className="field">
                    <span>Super Admin Username / Email</span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="QirovaTech@admin"
                      autoComplete="username"
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Password</span>
                    <div className="row" style={{ gap: 6 }}>
                      <input
                        type={showPw ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        autoComplete="current-password"
                        required
                      />
                      <button type="button" className="btn sm" onClick={() => setShowPw((v) => !v)}>{showPw ? 'Hide' : 'Show'}</button>
                    </div>
                  </label>
                  <button className="btn primary" style={{ width: '100%', padding: '10px 16px', marginTop: 4 }} disabled={busySuper || !username.trim() || !password}>
                    {busySuper ? 'Signing in…' : 'Sign in as Super Admin'}
                  </button>
              </form>
            </div>
          )}

          {showCompany && (
            <div className="login-card" style={{ width: '100%' }}>
              <div className="row spread mb">
                <span className="badge cyan">Company Admin / Developer</span>
                <a className="small muted" href="/company-admin.html">/company-admin.html</a>
              </div>
              <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>
                Company <span className="grad-text">PQC Key Login</span>
              </h2>
              <p className="muted small" style={{ marginTop: 0 }}>
                Paste your Company Admin key (<code className="mono">qirova_v1.C...</code>) or Developer key (<code className="mono">qirova_v1.D...</code>) to open the Company Console.
              </p>

              {companyError && <ErrorBox error={companyError} />}

              <form onSubmit={submitCompanyKey}>
                <label className="field">
                  <span>Company / Developer PQC API Key</span>
                  <textarea
                    className="code"
                    rows={4}
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    placeholder="qirova_v1.C.<company_id>.<key_id>.<ml_dsa_sig>"
                    required
                  />
                </label>

                {parsed?.tier && (
                  <div className="row wrap mb" style={{ gap: 6 }}>
                    <span className={`badge ${TIER_BADGE[parsed.tier]}`}>{tierLabel(parsed.tier)}</span>
                    {parsed.companyId && <span className="badge mono">company: {parsed.companyId.slice(0, 12)}…</span>}
                    {parsed.keyId && <span className="badge mono">key: {parsed.keyId.slice(0, 12)}…</span>}
                  </div>
                )}

                <button className="btn primary" style={{ width: '100%', padding: '10px 16px', marginTop: 4 }} disabled={busyCompany || !key.trim()}>
                  {busyCompany ? 'Verifying key…' : 'Sign in to Company Console'}
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="mt">
          <button type="button" className="btn ghost sm" onClick={() => setShowAdvanced((v) => !v)}>
            {showAdvanced ? 'Hide connection settings' : 'Show connection settings'}
          </button>
          {showAdvanced && (
            <div className="card mt">
              <label className="field">
                <span>Backend base URL (blank = same-origin Vite proxy → http://127.0.0.1:8000)</span>
                <input type="url" value={base} placeholder="http://127.0.0.1:8000" onChange={(e) => setBase(e.target.value)} />
              </label>
              <label className="field">
                <span>Role override (only for non-standard key prefixes)</span>
                <select value={tierOverride} onChange={(e) => setTierOverride(e.target.value)}>
                  <option value="auto">Auto-detect from key</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                  <option value="COMPANY_ADMIN">Company Admin</option>
                  <option value="DEVELOPER">Developer</option>
                </select>
              </label>
              <button type="button" className="btn sm" onClick={onBaseApply}>Apply &amp; re-check gateway</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
