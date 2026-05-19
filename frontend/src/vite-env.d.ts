/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND_URL?: string;
  readonly VITE_JITSI_SCRIPT_URL?: string;
  readonly VITE_JITSI_DOMAIN?: string;
  readonly VITE_JITSI_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
