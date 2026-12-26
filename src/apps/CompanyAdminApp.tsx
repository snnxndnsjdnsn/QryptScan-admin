import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from '../auth/session';
import { ToastProvider } from '../components/ui';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { DashboardShell } from './Shell';
import { COMPANY_NAV } from './nav';
import LoginPage from '../pages/Login';
import OverviewPage from '../pages/Overview';
import DevelopersPage from '../pages/Developers';
import CryptoAssetsPage from '../pages/CryptoAssets';
import BillingCompanyPage from '../pages/BillingCompany';
import MigrationsPage from '../pages/Migrations';
import DeveloperSelfPage from '../pages/DeveloperSelf';
import ModelsProvidersPage from '../pages/ModelsProviders';
import ScansPage from '../pages/Scans';
import ToolkitPage from '../pages/Toolkit';
import ExplorerPage from '../pages/Explorer';
import SettingsPage from '../pages/Settings';

/**
 * /company-admin.html — company-scoped console.
 * COMPANY_ADMIN keys get the full company sections; DEVELOPER keys see only
 * their self-service + toolkit sections (nav is tier-filtered in the shell);
 * SUPER_ADMIN keys may visit in "company mode" via the top-bar Acting
 * company/developer selectors.
 */
function CompanyAdminGate({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  if (!session || session.tier === 'SUPER_ADMIN') return <LoginPage consoleScope="company" />;
  return <>{children}</>;
}

function renderPage(route: string) {
  if (route === 'overview') return <OverviewPage />;
  if (route === 'developers') return <DevelopersPage />;
  if (route === 'crypto-assets') return <CryptoAssetsPage />;
  if (route === 'billing-company') return <BillingCompanyPage />;
  if (route === 'migrations') return <MigrationsPage />;
  if (route === 'developer-self') return <DeveloperSelfPage />;
  if (route === 'models') return <ModelsProvidersPage />;
  if (route === 'scans') return <ScansPage />;
  if (route.startsWith('toolkit/')) return <ToolkitPage section={route.slice('toolkit/'.length)} />;
  if (route === 'explorer') return <ExplorerPage />;
  if (route === 'settings') return <SettingsPage />;
  return <OverviewPage />;
}

function CompanyAdminAppInner() {
  const { session } = useAuth();
  const isSuperVisitor = session?.tier === 'SUPER_ADMIN';
  return (
    <CompanyAdminGate>
      <DashboardShell
        variant="company"
        navItems={COMPANY_NAV}
        crossLink={isSuperVisitor ? { href: '/super-admin.html', label: '← Super Admin Console' } : null}
        modeBadge={isSuperVisitor ? 'Super Admin · company mode' : null}
        renderPage={renderPage}
      />
    </CompanyAdminGate>
  );
}

export default function CompanyAdminApp() {
  return (
    <ErrorBoundary label="Company Admin console">
      <AuthProvider>
        <ToastProvider>
          <CompanyAdminAppInner />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
