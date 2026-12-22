import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

// The ECDAT gateway is same-origin ONLY through this proxy:
//  - GatewayMiddleware (auth) runs before CORSMiddleware, so browser CORS
//    preflights (OPTIONS) are rejected with 401 before CORS can answer.
//  - Backend CORS_ORIGINS defaults to http://localhost:3000,http://localhost:8080
//    (not :5173) and allow_methods omits PATCH.
// Serving the dashboard from the Vite dev/preview server and proxying /api
// (plus health probes) to the gateway avoids CORS entirely.
// Override the target with VITE_BACKEND_URL, e.g. when the gateway moves.
// The default origin lives in src/api/config.ts (single source of truth).
const configSrc = readFileSync(resolve(rootDir, 'src/api/config.ts'), 'utf8');
const defaultMatch = configSrc.match(/'((?:http|https):\/\/[^']+)'/);
const DEFAULT_ORIGIN = defaultMatch ? defaultMatch[1] : 'http://192.168.1.43:8000';
const backend = process.env.VITE_BACKEND_URL || DEFAULT_ORIGIN;

const proxy = {
  target: backend,
  changeOrigin: true,
};

export default defineConfig({
  plugins: [react()],
  // Three pages: landing/login (index.html), Super Admin console, Company Admin console.
  build: {
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        superAdmin: resolve(rootDir, 'super-admin.html'),
        companyAdmin: resolve(rootDir, 'company-admin.html'),
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': proxy,
      '/healthz': proxy,
      '/readyz': proxy,
      '/openapi.json': proxy,
    },
  },
  preview: {
    host: true,
    port: 4173,
    proxy: {
      '/api': proxy,
      '/healthz': proxy,
      '/readyz': proxy,
      '/openapi.json': proxy,
    },
  },
});
