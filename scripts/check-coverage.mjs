// Verifies every live OpenAPI operation is present in src/api/endpoints.ts.
const base = (process.env.BACKEND_URL || process.env.VITE_BACKEND_URL || 'http://192.168.1.43:8000').replace(/\/$/, '');
const spec = await (await fetch(`${base}/openapi.json`)).json();
const { readFileSync } = await import('node:fs');
const src = readFileSync(new URL('../src/api/endpoints.ts', import.meta.url), 'utf8');

const live = [];
for (const [path, ops] of Object.entries(spec.paths)) {
  for (const m of Object.keys(ops)) live.push(`${m.toUpperCase()} ${path}`);
}
const missing = live.filter((id) => !src.includes(`"${id}"`) && !src.includes(`id: "${id}"`));
console.log(`live operations: ${live.length}`);
if (missing.length) {
  console.log('MISSING from dashboard registry:');
  missing.forEach((m) => console.log('  ' + m));
  process.exit(1);
}
console.log('coverage OK — every live endpoint is in the dashboard registry.');
