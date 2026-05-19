const rawBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim() || '';
const rawJitsiScriptUrl = import.meta.env.VITE_JITSI_SCRIPT_URL?.trim() || '';
const rawJitsiDomain = import.meta.env.VITE_JITSI_DOMAIN?.trim() || '';
const rawJitsiBaseUrl = import.meta.env.VITE_JITSI_BASE_URL?.trim() || '';

function normalizeBackendUrl(url: string) {
  return url.replace(/\/$/, '');
}

export const BACKEND_URL = rawBackendUrl ? normalizeBackendUrl(rawBackendUrl) : '';
export const API_BASE_URL = BACKEND_URL ? `${BACKEND_URL}/api` : '/api';
export const JITSI_SCRIPT_URL = rawJitsiScriptUrl || 'https://localhost:8443/external_api.js';
export const JITSI_DOMAIN = rawJitsiDomain || 'localhost:8443';
export const JITSI_BASE_URL = rawJitsiBaseUrl || `https://${JITSI_DOMAIN}`;
