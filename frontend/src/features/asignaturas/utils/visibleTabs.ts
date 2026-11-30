import { ALL_TABS, type Role, type TabConfig } from '../constants/tabs';

export function isRole(value: string): value is Role {
  return value === 'ROLE_ESTUDIANTE' || value === 'ROLE_PROFESOR' || value === 'ROLE_ADMIN';
}

export function normalizeRole(role?: string | null): Role | null {
  return role && isRole(role) ? role : null;
}

/** Secciones de la asignatura visibles para un rol. */
export function getVisibleTabs(role: Role | null): TabConfig[] {
  return ALL_TABS.filter((t) => !t.roles || (role !== null && t.roles.includes(role)));
}
