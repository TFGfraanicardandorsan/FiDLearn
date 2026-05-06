const rawBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim() || '';

function normalizeBackendUrl(url: string) {
  return url.replace(/\/$/, '');
}

export const BACKEND_URL = rawBackendUrl ? normalizeBackendUrl(rawBackendUrl) : '';
export const API_BASE_URL = BACKEND_URL ? `${BACKEND_URL}/api` : '/api';
