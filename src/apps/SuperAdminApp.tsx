import { useEffect, type ReactNode } from 'react';
import { AuthProvider, useAuth, tierLabel } from '../auth/session';
import { ToastProvider } from '../components/ui';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { DashboardShell } from './Shell';
import { SUPER_NAV } from './nav';
import LoginPage from '../pages/Login';
import OverviewPage from '../pages/Overview';
import CompaniesPage from '../pages/Companies';
import BillingPlatformPage from '../pages/BillingPlatform';
import KeysAuditPage from '../pages/KeysAudit';
import QuantumHardwarePage from '../pages/QuantumHardware';
import MigrationsPage from '../pages/Migrations';
import ModelsProvidersPage from '../pages/ModelsProviders';
import ScansPage from '../pages/Scans';
import ToolkitPage from '../pages/Toolkit';
import ExplorerPage from '../pages/Explorer';
import SettingsPage from '../pages/Settings';

/** /super-admin.html — platform console. Only SUPER_ADMIN keys may enter. */
function SuperAdminGate({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth();

  useEffect(() => {
    if (session && session.tier !== 'SUPER_ADMIN') {
      window.location.replace('/company-admin.html');
    }
  }, [session]);

  if (!session) return <LoginPage consoleScope="super" />;

  if (session.tier !== 'SUPER_ADMIN') {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <h1 style={{ marginTop: 0 }}>Super Admin Console</h1>
          <p className="muted">
            This console is reserved for <strong>SUPER_ADMIN</strong> PQC keys. You are signed in as{' '}
            <strong>{tierLabel(session.tier)}</strong> — redirecting you to the Company Admin Console…
          </p>
          <div className="row wrap">
            <a className="btn primary" href="/company-admin.html">Open Company Admin Console</a>
            <button className="btn" onClick={logout}>Sign out</button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function renderPage(route: string) {
  if (route === 'overview') return <OverviewPage />;
  if (route === 'companies') return <CompaniesPage />;
  if (route === 'billing-platform') return <BillingPlatformPage />;
  if (route === 'keys-audit') return <KeysAuditPage />;
  if (route === 'quantum-hardware') return <QuantumHardwarePage />;
  if (route === 'migrations') return <MigrationsPage />;
  if (route === 'models') return <ModelsProvidersPage />;
  if (route === 'scans') return <ScansPage />;
  if (route.startsWith('toolkit/')) return <ToolkitPage section={route.slice('toolkit/'.length)} />;
  if (route === 'explorer') return <ExplorerPage />;
  if (route === 'settings') return <SettingsPage />;
  return <OverviewPage />;
}

function SuperAdminAppInner() {
  return (
    <SuperAdminGate>
      <DashboardShell
        variant="super"
        navItems={SUPER_NAV}
        crossLink={{ href: '/company-admin.html', label: 'Open Company Console ↗' }}
        renderPage={renderPage}
      />
    </SuperAdminGate>
  );
}

export default function SuperAdminApp() {
  return (
    <ErrorBoundary label="Super Admin console">
      <AuthProvider>
        <ToastProvider>
          <SuperAdminAppInner />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
