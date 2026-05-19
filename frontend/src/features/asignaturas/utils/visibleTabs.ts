import { ALL_TABS, type Role } from '../constants/tabs';

export function getVisibleTabs(user: { role: Role } | null) {
  return ALL_TABS.filter((t) => {
    if (!t.roles) return true;
    if (!user) return false;
    return t.roles.includes(user.role);
  });
}
// ESTO VA EN ASIGNATURA DETAIL PAGE, NO AQUÍ. CUANDO SE TENGA EL TIPO ROLE EN AUTH USER, TANTO FRONTEND COMO BACKEND
 // const TABS = getVisibleTabs(user);

 export function isRole(value: string): value is Role {
  return (
    value === 'ROLE_ESTUDIANTE' ||
    value === 'ROLE_PROFESOR' ||
    value === 'ROLE_ADMIN'
  );
}

export function normalizeRole(role?: string | null): Role | null {
  return role && isRole(role) ? role : null;
}