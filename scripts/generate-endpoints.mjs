// Regenerates src/api/endpoints.ts from the LIVE gateway OpenAPI spec.
// Usage: npm run gen:endpoints   (backend must be reachable; override with
// VITE_BACKEND_URL or BACKEND_URL env var). Default comes from src/api/config.ts.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const configSrc = readFileSync(new URL('../src/api/config.ts', import.meta.url), 'utf8');
const defaultMatch = configSrc.match(/'((?:http|https):\/\/[^']+)'/);
const DEFAULT_ORIGIN = defaultMatch ? defaultMatch[1] : 'http://192.168.1.43:8000';
const base = (process.env.BACKEND_URL || process.env.VITE_BACKEND_URL || DEFAULT_ORIGIN).replace(/\/$/, '');
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'src', 'api', 'endpoints.ts');

const res = await fetch(`${base}/openapi.json`);
if (!res.ok) throw new Error(`openapi fetch failed: ${res.status} from ${base}`);
const spec = await res.json();
const schemas = spec.components?.schemas || {};

const refName = (s) => (s?.$ref ? s.$ref.split('/').pop() : null);

function fieldType(v) {
  if (!v || typeof v !== 'object') return 'string';
  if (v.$ref) {
    const t = schemas[refName(v)];
    if (t?.enum) return 'enum';
    return 'string';
  }
  if (v.enum) return 'enum';
  if (v.anyOf) {
    const nonNull = v.anyOf.filter((x) => x.type !== 'null');
    if (nonNull.length === 1) return fieldType(nonNull[0]);
    return nonNull.some((x) => x.type === 'object' || x.type === 'array') ? 'json' : 'string';
  }
  if (v.type === 'integer' || v.type === 'number') return 'number';
  if (v.type === 'boolean') return 'boolean';
  if (v.type === 'array') return 'json';
  if (v.type === 'object') return 'json';
  return 'string';
}

function bodyFieldsOf(schema) {
  if (!schema) return null;
  const name = refName(schema);
  const resolved = name ? schemas[name] : schema;
  if (!resolved) return null;
  if (resolved.enum) return null;
  if (resolved.type === 'array') return 'array-json';
  if (!resolved.properties) {
    if (resolved.type === 'object') return 'raw-json';
    return null;
  }
  const required = new Set(resolved.required || []);
  return Object.entries(resolved.properties).map(([n, v]) => ({
    name: n,
    type: fieldType(v),
    required: required.has(n),
    ...(v.default !== undefined ? { default: v.default } : {}),
    ...(v.enum ? { enum: v.enum } : {}),
    ...((v.$ref && schemas[refName(v)]?.enum) ? { enum: schemas[refName(v)].enum } : {}),
  }));
}

function rolesFor(path) {
  if (path.startsWith('/api/v1/admin')) return ['SUPER_ADMIN'];
  if (path.startsWith('/api/v1/companies') || path.startsWith('/api/v1/company/')) return ['COMPANY_ADMIN', 'SUPER_ADMIN'];
  if (path.startsWith('/api/v1/developers') || path.startsWith('/api/v1/developer/')) return ['DEVELOPER', 'COMPANY_ADMIN', 'SUPER_ADMIN'];
  // Auth endpoints: login is username/password (anyone can attempt; gateway
  // decides), /auth/me validates whatever key is presented — all tiers.
  if (path.startsWith('/api/v1/auth')) return ['SUPER_ADMIN', 'COMPANY_ADMIN', 'DEVELOPER'];
  return ['SUPER_ADMIN', 'COMPANY_ADMIN', 'DEVELOPER'];
}

function sectionFor(path, tags) {
  if (path === '/' || path === '/healthz' || path === '/readyz') return 'system';
  if (path.startsWith('/api/v1/auth')) return 'auth';
  if (path.startsWith('/api/v1/admin/billing')) return 'billing-platform';
  if (path.startsWith('/api/v1/company/billing')) return 'billing-company';
  if (path.startsWith('/api/v1/developer/billing')) return 'billing-developer';
  if (path.startsWith('/api/v1/admin/quantum') || path.includes('hardware')) return 'quantum-hardware';
  if (path.startsWith('/api/v1/admin/companies')) return 'companies';
  if (path.startsWith('/api/v1/admin/models') || path.startsWith('/api/v1/admin/providers') || path.startsWith('/api/v1/companies/models')) return 'models-providers';
  if (path.startsWith('/api/v1/admin/migrations') || path.startsWith('/api/v1/companies/migrations') || path.startsWith('/api/v1/developers/migration')) return 'migrations';
  if (path.startsWith('/api/v1/admin/analytics')) return 'analytics-platform';
  if (path.startsWith('/api/v1/admin/keys') || path.startsWith('/api/v1/admin/audit')) return 'keys-audit';
  if (path.startsWith('/api/v1/companies/developers')) return 'developers';
  if (path.startsWith('/api/v1/companies/analytics')) return 'analytics-company';
  if (path.startsWith('/api/v1/companies')) return 'company';
  if (path.startsWith('/api/v1/developers')) return 'developer-self';
  if (path.startsWith('/api/v1/pipeline') || path.startsWith('/api/v1/scans')) return 'pipeline-scans';
  if (path.startsWith('/api/v1/scan')) return 'scans';
  if (path.startsWith('/api/v1/classify')) return 'classify';
  if (path.startsWith('/api/v1/risk')) return 'risk';
  if (path.startsWith('/api/v1/quantum')) return 'quantum';
  if (path.startsWith('/api/v1/knowledge') || path.startsWith('/api/v1/rag') || path.startsWith('/api/v1/intel')) return 'knowledge-llm';
  if (path.startsWith('/api/v1/llm') || path.startsWith('/api/v1/ai')) return 'knowledge-llm';
  if (path.startsWith('/api/v1/compliance')) return 'compliance';
  if (path.startsWith('/api/v1/remediation') || path === '/api/v1/remediate') return 'remediation';
  if (path.startsWith('/api/v1/redteam') || path.startsWith('/api/v1/security') || path.startsWith('/api/v1/robust')) return 'redteam-security';
  if (path.startsWith('/api/v1/audit')) return 'keys-audit';
  if (path.startsWith('/api/v1/system') || path.startsWith('/api/v1/health') || path.startsWith('/api/v1/models')) return 'system';
  return tags?.[0] || 'system';
}

const endpoints = [];
for (const [path, ops] of Object.entries(spec.paths)) {
  for (const [method, op] of Object.entries(ops)) {
    const params = (op.parameters || []).map((p) => ({
      name: p.name,
      in: p.in,
      required: !!p.required,
      type: fieldType(p.schema || {}),
      ...(p.schema?.default !== undefined ? { default: p.schema.default } : {}),
      ...(p.schema?.enum ? { enum: p.schema.enum } : {}),
      ...(p.schema?.$ref && schemas[refName(p.schema)]?.enum ? { enum: schemas[refName(p.schema)].enum } : {}),
    }));
    let body = null;
    let bodySchema = null;
    if (op.requestBody?.content) {
      const ct = Object.keys(op.requestBody.content)[0];
      const sch = op.requestBody.content[ct]?.schema;
      body = bodyFieldsOf(sch);
      bodySchema = refName(sch) || (sch?.type === 'array' ? `array<${refName(sch.items) || 'object'}>` : null);
    }
    endpoints.push({
      id: `${method.toUpperCase()} ${path}`,
      method: method.toUpperCase(),
      path,
      title: op.summary || path,
      description: (op.description || '').split('\n')[0].slice(0, 220),
      tags: op.tags || [],
      section: sectionFor(path, op.tags),
      roles: rolesFor(path),
      params,
      body,
      bodySchema,
    });
  }
}
endpoints.sort((a, b) => a.section.localeCompare(b.section) || a.path.localeCompare(b.path) || a.method.localeCompare(b.method));

const header = `// AUTO-GENERATED from the live gateway OpenAPI spec (${base}/openapi.json).
// Regenerate with: npm run gen:endpoints
// Role gating here is UX-only; the gateway enforces RBAC + tenant context server-side.

export type Role = 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'DEVELOPER';
export type FieldType = 'string' | 'number' | 'boolean' | 'enum' | 'json';

export interface FieldDef {
  name: string;
  type: FieldType;
  required?: boolean;
  default?: unknown;
  enum?: string[];
}

export interface ParamDef {
  name: string;
  in: 'path' | 'query' | 'header';
  required?: boolean;
  type: FieldType;
  default?: unknown;
  enum?: string[];
}

export interface EndpointDef {
  id: string;
  method: string;
  path: string;
  title: string;
  description: string;
  tags: string[];
  section: string;
  roles: Role[];
  params: ParamDef[];
  /** Field list for object bodies, 'raw-json' for free-form objects, 'array-json' for array bodies, null for no body. */
  body: FieldDef[] | 'raw-json' | 'array-json' | null;
  bodySchema: string | null;
}

export const ENDPOINTS: EndpointDef[] = `;

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, header + JSON.stringify(endpoints, null, 2).replace(/"([^"]+)":/g, '$1:') + ';\n\nexport const ENDPOINT_COUNT = ENDPOINTS.length;\n\nexport function endpointById(id: string): EndpointDef | undefined {\n  return ENDPOINTS.find((e) => e.id === id);\n}\n\nexport function endpointsForSection(section: string): EndpointDef[] {\n  return ENDPOINTS.filter((e) => e.section === section);\n}\n');
console.log(`wrote ${endpoints.length} endpoints -> ${out}`);
