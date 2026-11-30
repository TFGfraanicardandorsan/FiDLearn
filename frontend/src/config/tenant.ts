/**
 * Institución (tenant) desde la que se usa la aplicación. Se decide, por orden:
 *  1. ?institucion=codigo en la URL (enlaces que reparte cada centro); se recuerda.
 *  2. Subdominio sobre VITE_BASE_DOMAIN (uni-sevilla.fidlearn.es -> uni-sevilla).
 *  3. La última institución recordada en este navegador.
 *  4. VITE_DEFAULT_TENANT o 'default'.
 * Con sesión iniciada manda el token: el backend rechaza una cabecera distinta.
 */
const STORAGE_KEY = 'fidlearn.institucion';
const COOKIE = 'fidlearn_tenant';
const BASE_DOMAIN = import.meta.env.VITE_BASE_DOMAIN?.trim().toLowerCase() || '';
const DEFAULT_TENANT = import.meta.env.VITE_DEFAULT_TENANT?.trim() || 'default';
const VALID = /^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/;

function safeStorage<T>(fn: () => T, fallback: T): T {
  try { return fn(); } catch { return fallback; }
}

function fromSubdomain(): string | null {
  if (!BASE_DOMAIN) return null;
  const host = window.location.hostname.toLowerCase();
  if (!host.endsWith(`.${BASE_DOMAIN}`)) return null;
  const sub = host.slice(0, -(BASE_DOMAIN.length + 1));
  return VALID.test(sub) ? sub : null;
}

export function getTenant(): string {
  const fromUrl = new URLSearchParams(window.location.search).get('institucion')?.trim().toLowerCase();
  if (fromUrl && VALID.test(fromUrl)) {
    safeStorage(() => localStorage.setItem(STORAGE_KEY, fromUrl), undefined);
    return fromUrl;
  }
  return fromSubdomain()
    ?? safeStorage(() => localStorage.getItem(STORAGE_KEY), null)
    ?? DEFAULT_TENANT;
}

/** Cambia de institución (desde el login). Devuelve false si el código no es válido. */
export function setTenant(codigo: string): boolean {
  const value = codigo.trim().toLowerCase();
  if (!VALID.test(value)) return false;
  safeStorage(() => localStorage.setItem(STORAGE_KEY, value), undefined);
  return true;
}

/** El SSO es una navegación completa (sin cabeceras): la institución viaja en una cookie. */
export function rememberTenantForSso(): void {
  document.cookie = `${COOKIE}=${encodeURIComponent(getTenant())}; path=/; max-age=600; SameSite=Lax`;
}

export const canChooseTenant = !BASE_DOMAIN;
