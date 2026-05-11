export type Role =
  | 'ROLE_ESTUDIANTE'
  | 'ROLE_PROFESOR'
  | 'ROLE_ADMIN';

export type Tab =
  | 'info'
  | 'anuncios'
  | 'materiales'
  | 'horarios'
  | 'tareas'
  | 'evaluaciones'
  | 'simulacros'
  | 'foro'
  | 'grupos'
  | 'calificaciones'
  | 'asistencia'
  | 'progreso'
  | 'rubricas'
  | 'logros'
  | 'tutorias'
  | 'estudiantes';

type TabConfig = {
  key: Tab;
  label: string;
  icon: string;
  roles?: Role[]; // undefined = acceso público
};

export const ALL_TABS: TabConfig[] = [
  { key: 'info', label: 'Información', icon: 'i' },
  { key: 'anuncios', label: 'Anuncios', icon: '!' },
  { key: 'materiales', label: 'Materiales', icon: '#' },
  { key: 'horarios', label: 'Horarios', icon: 'H' },
  { key: 'tareas', label: 'Tareas', icon: 'T' },
  { key: 'evaluaciones', label: 'Evaluaciones', icon: 'E' },
  { key: 'simulacros', label: 'Simulacros', icon: 'S' },
  { key: 'foro', label: 'Foro', icon: 'F' },
  { key: 'grupos', label: 'Grupos', icon: 'G' },
  { key: 'calificaciones', label: 'Calificaciones', icon: 'C' },
  { key: 'asistencia', label: 'Asistencia', icon: 'A' },
  { key: 'progreso', label: 'Progreso', icon: 'P' },
  { key: 'rubricas', label: 'Rúbricas', icon: 'R' },
  { key: 'logros', label: 'Logros', icon: '🏆' },
  { key: 'tutorias', label: 'Tutorías', icon: '📅' },

  // Solo administradores
  { key: 'estudiantes', label: 'Estudiantes', icon: 'U', roles: ['ROLE_ADMIN'] },
];