import type { Role } from '../api/endpoints';

export interface NavItem {
  route: string;
  label: string;
  icon: string;
  group: string;
  roles: Role[];
}

const ALL: Role[] = ['SUPER_ADMIN', 'COMPANY_ADMIN', 'DEVELOPER'];
const TOOLKIT_ROLES: Role[] = ALL;

/** Super Admin console — platform-level sections only (served at /super-admin.html). */
export const SUPER_NAV: NavItem[] = [
  { route: 'overview', label: 'Platform overview', icon: '◈', group: 'Home', roles: ['SUPER_ADMIN'] },
  { route: 'companies', label: 'Companies', icon: '⬢', group: 'Platform (Super Admin)', roles: ['SUPER_ADMIN'] },
  { route: 'billing-platform', label: 'Platform billing', icon: '◉', group: 'Platform (Super Admin)', roles: ['SUPER_ADMIN'] },
  { route: 'keys-audit', label: 'Keys & audit', icon: '⚿', group: 'Platform (Super Admin)', roles: ['SUPER_ADMIN'] },
  { route: 'quantum-hardware', label: 'Quantum hardware', icon: '⚛', group: 'Platform (Super Admin)', roles: ['SUPER_ADMIN'] },
  { route: 'migrations', label: 'Migrations (all companies)', icon: '⇄', group: 'Platform (Super Admin)', roles: ['SUPER_ADMIN'] },
  { route: 'models', label: 'Models & providers', icon: '⬣', group: 'Platform (Super Admin)', roles: ['SUPER_ADMIN'] },
  { route: 'scans', label: 'Scans & pipeline', icon: '⌕', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/risk', label: 'Risk & quantum scoring', icon: '⚠', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/quantum', label: 'Quantum economics', icon: '∑', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/knowledge-llm', label: 'Knowledge · RAG · LLM chat', icon: '✦', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/compliance', label: 'Compliance', icon: '§', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/remediation', label: 'Remediation', icon: '✚', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/redteam-security', label: 'Red team & security', icon: '⚔', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/system', label: 'System & health', icon: '♥', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'explorer', label: 'API Explorer (all endpoints)', icon: '⌘', group: 'Reference', roles: TOOLKIT_ROLES },
  { route: 'settings', label: 'Settings & connection', icon: '⚙', group: 'Reference', roles: TOOLKIT_ROLES },
];

/**
 * Company Admin console — company-scoped sections only (served at /company-admin.html).
 * Developer keys land here too, seeing only their self-service + toolkit sections.
 * Super Admins may visit as "company mode" (Acting company selector in the top bar).
 */
export const COMPANY_NAV: NavItem[] = [
  { route: 'overview', label: 'Company overview', icon: '◈', group: 'Home', roles: ALL },
  { route: 'developers', label: 'Developers', icon: '👥', group: 'Company', roles: ['COMPANY_ADMIN', 'SUPER_ADMIN'] },
  { route: 'crypto-assets', label: 'Crypto assets', icon: '🔐', group: 'Company', roles: ['COMPANY_ADMIN', 'SUPER_ADMIN'] },
  { route: 'billing-company', label: 'Company billing', icon: '▣', group: 'Company', roles: ['COMPANY_ADMIN', 'SUPER_ADMIN'] },
  { route: 'migrations', label: 'Migrations', icon: '⇄', group: 'Company', roles: ['COMPANY_ADMIN', 'SUPER_ADMIN'] },
  { route: 'developer-self', label: 'Developer view · profile · billing · keys', icon: '◎', group: 'Developer', roles: ALL },
  { route: 'models', label: 'Models & providers', icon: '⬣', group: 'Developer', roles: ALL },
  { route: 'scans', label: 'Scans & pipeline', icon: '⌕', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/risk', label: 'Risk & quantum scoring', icon: '⚠', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/quantum', label: 'Quantum economics', icon: '∑', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/knowledge-llm', label: 'Knowledge · RAG · LLM chat', icon: '✦', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/compliance', label: 'Compliance', icon: '§', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/remediation', label: 'Remediation', icon: '✚', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/redteam-security', label: 'Red team & security', icon: '⚔', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'toolkit/system', label: 'System & health', icon: '♥', group: 'PQC toolkit', roles: TOOLKIT_ROLES },
  { route: 'explorer', label: 'API Explorer (all endpoints)', icon: '⌘', group: 'Reference', roles: TOOLKIT_ROLES },
  { route: 'settings', label: 'Settings & connection', icon: '⚙', group: 'Reference', roles: TOOLKIT_ROLES },
];
