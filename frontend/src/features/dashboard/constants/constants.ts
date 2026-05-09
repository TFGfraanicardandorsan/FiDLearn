import type { CardConfig } from '../types';

export const DASHBOARD_CARDS: CardConfig[] = [
  { label: 'Cursos', value: 0, to: '/asignaturas', color: 'bg-sky-500' },
  { label: 'Usuarios', value: 0, to: '/usuarios', color: 'bg-navy-700' },
  { label: 'Clases', value: 0, to: '/clases', color: 'bg-sky-700' },
  { label: 'Materiales', value: 0, to: '/materiales', color: 'bg-navy-600' },
];
