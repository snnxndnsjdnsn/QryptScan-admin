import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  loadSession, saveSession, parseKeyString, verifyKey,
  getActingCompany, setActingCompany, getActingDeveloper, setActingDeveloper,
  type Session,
} from '../api/client';
import type { Role } from '../api/endpoints';

interface AuthState {
  session: Session | null;
  actingCompany: string;
  setActingCompanyId: (id: string) => void;
  actingDeveloper: string;
  setActingDeveloperId: (id: string) => void;
  login: (key: string, tierOverride?: Role) => Promise<Session>;
  logout: () => void;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [actingCompany, setActingCompanyState] = useState<string>(() => getActingCompany());
  const [actingDeveloper, setActingDeveloperState] = useState<string>(() => getActingDeveloper());

  const logout = useCallback(() => {
    saveSession(null);
    setSession(null);
  }, []);

  const login = useCallback(async (key: string, tierOverride?: Role) => {
    const trimmed = key.trim();
    const parsed = parseKeyString(trimmed);
    const tier: Role = tierOverride || parsed?.tier || 'COMPANY_ADMIN';
    await verifyKey(trimmed, tier);
    const s: Session = {
      key: trimmed,
      tier,
      companyId: parsed?.companyId ?? null,
      keyId: parsed?.keyId ?? null,
    };
    saveSession(s);
    if (tier === 'COMPANY_ADMIN' && parsed?.companyId) {
      setActingCompany(parsed.companyId);
      setActingCompanyState(parsed.companyId);
    }
    setSession(s);
    return s;
  }, []);

  const setActingCompanyId = useCallback((id: string) => {
    setActingCompany(id);
    setActingCompanyState(id);
  }, []);

  const setActingDeveloperId = useCallback((id: string) => {
    setActingDeveloper(id);
    setActingDeveloperState(id);
  }, []);

  const value = useMemo<AuthState>(
    () => ({ session, actingCompany, setActingCompanyId, actingDeveloper, setActingDeveloperId, login, logout }),
    [session, actingCompany, actingDeveloper, login, logout, setActingCompanyId, setActingDeveloperId],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function tierLabel(tier: Role): string {
  return tier === 'SUPER_ADMIN' ? 'Super Admin' : tier === 'COMPANY_ADMIN' ? 'Company Admin' : 'Developer';
}

/** Does this role satisfy a minimum required tier? Hierarchy: SUPER_ADMIN > COMPANY_ADMIN > DEVELOPER. */
export function roleAtLeast(role: Role, minimum: Role): boolean {
  const rank: Record<Role, number> = { DEVELOPER: 0, COMPANY_ADMIN: 1, SUPER_ADMIN: 2 };
  return rank[role] >= rank[minimum];
}
