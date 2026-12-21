# QIROVA ECDAT Dashboard

Business dashboard for the ECDAT gateway — **two separate console pages**, themed after [qirovatech.com](https://qirovatech.com) (extracted brand tokens:
primary `#615fff`, purple `#863bff`, cyan `#00b8db`, charcoal `#0b1f33`, Geist Variable, dark `#000/#202027` surfaces).

It covers **all 215 operations** in the live gateway OpenAPI spec (`http://192.168.1.43:8000/openapi.json`, v3.0.0):
bespoke pages for the core business flows plus a schema-generated runner for every single endpoint.

## Run

```bash
cd qirova-dashboard
npm install          # esbuild postinstall is pre-approved via allowScripts in package.json
npm run dev          # http://localhost:5173  (Vite proxies /api → http://192.168.1.43:8000)
# production build:
npm run build        # → dist/ (three HTML pages, code-split)
npm run preview      # http://localhost:4173 (same proxy)
```

### The two console pages

| Page | URL | Who lands there | Identity |
|---|---|---|---|
| **Super Admin Console** | `/super-admin.html` | `SUPER_ADMIN` keys only (other tiers are bounced to the company page) | Violet platform sidebar, “SUPER ADMIN CONSOLE” |
| **Company Admin Console** | `/company-admin.html` | `COMPANY_ADMIN` (full company sections) and `DEVELOPER` keys (self-service + toolkit only); Super Admins may visit in “company mode” | Cyan company sidebar, “COMPANY ADMIN CONSOLE” |
| Landing / sign-in | `/` (`index.html`) | Everyone | Verifies the PQC key, then routes by tier to the correct console |

Each console has its **own navigation and sections** (`src/apps/nav.ts`): platform sections (Companies, Platform
Billing, Keys & Audit, Quantum Hardware…) exist only in the Super page; company sections (Developers, Company
Billing…) only in the Company page. A Super Admin can cross over with the “Open Company Console ↗” button in the
Super sidebar (and back via “← Super Admin Console”), using the top-bar Acting company/developer selectors for
tenant context. Toolkit/Explorer/Settings are shared components, filtered per tier inside each console.

Backend target override: `VITE_BACKEND_URL=http://<host>:8000 npm run dev` (see `.env.example`).

> **Why the proxy is mandatory:** the gateway's auth middleware runs *before* `CORSMiddleware`, so browser CORS
> preflights (`OPTIONS` with `X-API-Key`) are rejected with `401 Invalid API key` before CORS can answer; default
> `CORS_ORIGINS` (`localhost:3000,localhost:8080`) also excludes `:5173` and `allow_methods` omits `PATCH`.
> Serving the dashboard same-origin (Vite dev/preview proxy, or in production behind the gateway's `/app` static
> mount / a reverse proxy for `/api`) avoids CORS entirely. The in-app *Settings → Backend base URL* exists for
> future backends that fix CORS; blank (proxy) is the recommended default.

## Sign-in (Super Admin password, or PQC key)

Authentication is a PQC key (`X-API-Key` / `Bearer`). The login screen offers two modes:

- **Super Admin password (default tab)** — `POST /api/v1/auth/login` with the bootstrap
  username/password (`ECDAT_SUPER_ADMIN_USERNAME` / `ECDAT_SUPER_ADMIN_PASSWORD`, default user
  `QirovaTech@admin`) exchanges them for a freshly minted Super Admin key, shown **once** in the UI
  (copy it — it also works in the VS Code extension). **Continue** then runs the normal key-verification
  session flow. Each login mints a new key; old keys stay valid until revoked/expired. Wrong
  credentials → generic `401`; repeated failures → `429`.
- **I have a PQC key** — paste `qirova_v1.<S|C|D>.<company_id>.<key_id>.<…>` (8 segments); the tier is
  auto-detected (**S**uper, **C**ompany, **D**eveloper) and verified against a tier-appropriate endpoint
  (`admin/analytics/global`, `companies/dashboard`, `developers/profile`).

The key stays in the tab's `sessionStorage` only. Tier parsing is UX-only — the gateway always enforces RBAC.

Tenant context (per `INTERNAL_API_DOCUMENTATION.md` + gateway code) is handled for you:

| Caller | Company-scoped (`/companies/*`, `/company/billing/*`) | Developer-scoped (`/developers/*`, `/developer/billing/*`) |
|---|---|---|
| `COMPANY_ADMIN` | own company (from key) | must pick **Acting developer** (`?developer_id=`) |
| `SUPER_ADMIN` | must pick **Acting company** (`?company_id=`) | must pick **Acting developer** (`?developer_id=`) |
| `DEVELOPER` | 403 (by design) | self only |

Both selectors live in the top bar (SA company list + developer list are auto-loaded as datalists) and are
also editable under *Settings*.

## What's inside

| Tier | Pages |
|---|---|
| **Super Admin** | Platform overview (global/companies/usage/billing analytics, health, resources, model inventory) · Companies (create → auto Company-Admin key, edit, suspend/delete, issue/revoke/rotate keys, per-company quantum-hardware grants) · Platform billing (plans CRUD, company billing profiles, invoice lifecycle generate→approve→send→mark-paid/partial/reset, payments, pricing rules, FX conversion rates, credits, usage metrics, billing audit) · Keys & audit (all keys with filters, global audit log, audit-chain verify) · Quantum hardware (IBM credentials write-only, QPU pricing caps) · Migrations (cross-company approve/reject/schedule) · Models & LLM providers (deploy/patch/retire/metrics, provider test) |
| **Company Admin** | Company overview (dashboard, analytics incl. bug-fixes) · Developers (create → key, edit, suspend, issue/revoke/rotate keys, feature grants `scan/classify/risk/remediate/chat/migrate/quantum/quantum_hardware/rag/cbom`, per-developer + aggregate limits) · Company billing (summary, currency switch USD/INR, usage & history, per-developer priced usage, invoices/payments, plan + available plans) · Company models/providers (BYO) · Migrations (CRUD + execute) |
| **Developer** | My profile/usage/limits/features/bug-fixes · own billing (pricing-free by design: usage, history, limits, invoice *statuses*, cost estimate) · key rotation · workspace migration execute |
| **All tiers (PQC toolkit)** | Scans & pipeline (29-model audit, file-upload audit, scan history, CycloneDX CBOM / CSV / report downloads, lifecycle scan create→findings/risk/compliance/migration/report, source/binary/APK/entropy scans, classify/misuse) · Risk (QARS, portfolio, forecast, Monte Carlo, GNN) · Quantum economics (attack costs, PQC matrix, QSCRS, Mosca/HNDL + batches, temporal predict/retrain, migration-cost, calibration) · Knowledge/RAG/LLM (CDKG, hybrid/vector/embed, trust, temporal, vuln, crypto-API, compliance KB, RAG ingest/sync, `/llm/generate`, AI chat UI) · Compliance (CERT-In, DPDP, DST roadmap/status, scan reports) · Remediation (diff generation, rules CRUD/evaluate, roadmap + Gantt) · Red team & security (campaign run/timeline, hardware status/estimate/run, trapdoor, robust detect) · System (health components, resources, VRAM evict, model status) |
| **Reference** | **API Explorer** — every one of the 215 operations with auto-generated forms from the OpenAPI schemas; **Settings & connection** — base URL, tenant context, live connectivity probes |

One-time-issued key material (company creation, key issue/rotate, developer creation) is displayed with
copy/download affordances and a “shown only once” warning, since the gateway never returns it again.

## Endpoint registry (keep in sync)

`src/api/endpoints.ts` is **generated from the live spec** — never hand-edit:

```bash
npm run gen:endpoints     # fetch <backend>/openapi.json → registry (215 ops at time of writing)
npm run check:coverage    # assert every live operation is present in the registry
```

Role gating in the registry is UX-only; the gateway enforces scopes, feature grants and tenant rules server-side
(feature-gated calls may legitimately return `403` for a developer without that grant).

## Project layout

```
index.html / super-admin.html / company-admin.html   the three pages (Vite multi-page build)
src/
  App.tsx                  landing entry: sign-in + tier routing to the two consoles
  super-admin.tsx          Super Admin page entry   ·   company-admin.tsx  Company Admin page entry
  apps/Shell.tsx           shared shell (variant-themed sidebar, top-bar tenant selectors, theme toggle)
  apps/nav.ts              SUPER_NAV vs COMPANY_NAV (separate nav per console)
  apps/SuperAdminApp.tsx   /super-admin.html app (SUPER_ADMIN guard + platform sections)
  apps/CompanyAdminApp.tsx /company-admin.html app (company sections; developer-limited nav)
  auth/session.tsx         PQC-key session (parse/verify/store), role helpers
  api/client.ts            gateway client (X-API-Key, tenant injection, blob downloads, base64 files)
  api/endpoints.ts         GENERATED registry of all operations (npm run gen:endpoints)
  components/ui.tsx        schema-driven forms, endpoint runner, tables, modals, toasts, badges
  components/charts.tsx    dependency-free bars/sparkline/meters
  pages/                   Login, Overview, Companies, Developers, Billing×3, ModelsProviders,
                           Migrations, KeysAudit, QuantumHardware, Scans, Toolkit, Explorer, Settings
  styles.css               QIROVA brand theme (tokens from qirovatech.com, dark + light)
scripts/                   generate-endpoints.mjs, check-coverage.mjs
```

## Verification performed

- `npm run build` (TypeScript strict + Vite) — passes.
- `npm run check:coverage` — all 215 live operations present in the registry.
- Dev server + proxy smoke: page served, `/healthz` 200, `/api/v1/health` 200, unauthenticated admin call returns
  the gateway's `401 {"detail":"Invalid API key"}` JSON through the proxy.
- In-browser check (Chromium): login renders with live gateway probe; fake `S`-tier key parses to *Super Admin*
  and is correctly rejected (`401 Invalid API key`); injected-session previews confirmed the separate consoles —
  root `/` redirects SA keys to `/super-admin.html` (PLATFORM CONSOLE nav, no company sections) and a
  `COMPANY_ADMIN` session opening `/super-admin.html` is bounced to `/company-admin.html` (COMPANY CONSOLE nav:
  Developers, Company Billing, Migrations…) — with clean 401 error states (no app console errors).

Authenticated business flows (create company → issue keys → billing…) require a **real key issued by the gateway**
(the live backend on `192.168.1.43:8000` has no public bootstrap key in the repo), so those paths are verified
structurally (schema forms from the live OpenAPI spec + documented tenant rules) rather than with live data.
Sign in with your Super Admin key to exercise them end-to-end.
