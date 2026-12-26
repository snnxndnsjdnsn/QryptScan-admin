import { useEffect } from 'react';
import { AuthProvider, useAuth } from './auth/session';
import { ToastProvider } from './components/ui';
import { ErrorBoundary } from './components/ErrorBoundary';
import LoginPage from './pages/Login';

/**
 * Root entry (index.html) — sign-in + console routing only.
 *  - SUPER_ADMIN keys  → /super-admin.html   (platform console)
 *  - COMPANY_ADMIN / DEVELOPER keys → /company-admin.html (company console)
 * The two consoles are separate pages with separate navigation and sections.
 */
function LandingInner() {
  const { session, logout } = useAuth();

  useEffect(() => {
    if (!session) return;
    window.location.replace(session.tier === 'SUPER_ADMIN' ? '/super-admin.html' : '/company-admin.html');
  }, [session]);

  if (!session) return <LoginPage consoleScope="company" />;

  return (
    <div className="login-wrap">
      <div className="login-card" style={{ textAlign: 'center' }}>
        <span className="spinner" />
        <h1 style={{ margin: '14px 0 6px' }}>Routing you to your console…</h1>
        <p className="muted">
          {session.tier === 'SUPER_ADMIN' ? 'Super Admin Console: /super-admin.html' : 'Company Admin Console: /company-admin.html'}
        </p>
        <div className="row wrap" style={{ justifyContent: 'center' }}>
          <a className="btn primary" href="/super-admin.html">Super Admin Console</a>
          <a className="btn" href="/company-admin.html">Company Admin Console</a>
          <button className="btn ghost" onClick={logout}>Sign out</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary label="sign-in">
      <AuthProvider>
        <ToastProvider>
          <LandingInner />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
