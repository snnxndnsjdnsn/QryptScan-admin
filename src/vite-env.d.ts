/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Gateway origin override (e.g. http://192.168.1.43:8000). Defaults to the ECDAT gateway. */
  readonly VITE_BACKEND_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}