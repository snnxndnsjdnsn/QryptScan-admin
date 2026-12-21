import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

// The ECDAT gateway is same-origin ONLY through this proxy:
//  - GatewayMiddleware (auth) runs before CORSMiddleware, so browser CORS
//    preflights (OPTIONS) are rejected with 401 before CORS can answer.
//  - Backend CORS_ORIGINS defaults to http://localhost:3000,http://localhost:8080
//    (not :5173) and allow_methods omits PATCH.
// Serving the dashboard from the Vite dev/preview server and proxying /api
// (plus health probes) to the gateway avoids CORS entirely.
// Override the target with VITE_BACKEND_URL, e.g. when the gateway moves.
const backend = process.env.VITE_BACKEND_URL || 'http://192.168.1.43:8000';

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
