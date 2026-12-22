/**
 * Runtime configuration for the dashboard.
 *
 * The gateway origin is the ONE place it is defined for build-time defaults:
 *  - `VITE_BACKEND_URL` (build/dev env) overrides it — see vite.config.ts,
 *    .env.example and README.
 *  - At runtime the user can still override the base URL in Settings →
 *    Gateway connection (stored in localStorage); that takes precedence.
 *
 * Never hardcode the gateway IP anywhere else — import from here.
 */
export const BACKEND_ORIGIN =
  (import.meta.env.VITE_BACKEND_URL)?.replace(/\/$/, '') || 'http://192.168.1.43:8000';

/** Storage keys used by the API client (kept here so pages/scripts can share them). */
export const STORAGE_KEYS = {
  session: 'qirova_dash_session',
  base: 'qirova_dash_base',
  actingCompany: 'qirova_acting_company',
  actingDeveloper: 'qirova_acting_developer',
} as const;