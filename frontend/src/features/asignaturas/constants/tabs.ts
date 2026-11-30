import type { IconName } from '../../../shared/components/AppIcon';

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
  | 'estudiantes'
  | 'riesgo';

export type TabGroup = 'inicio' | 'aprender' | 'evaluacion' | 'seguimiento' | 'comunidad' | 'gestion';

export type TabConfig = {
  key: Tab;
  /** Etiqueta para profesorado y administración */
  label: string;
  /** Etiqueta en primera persona para estudiantes (si difiere) */
  studentLabel?: string;
  /** Frase corta que explica qué hay en la sección */
  hint: string;
  icon: IconName;
  group: TabGroup;
  roles?: Role[]; // undefined = acceso para todos los roles
};

export const TAB_GROUPS: { key: TabGroup; label: string }[] = [
  { key: 'inicio', label: '' },
  { key: 'aprender', label: 'Aprender' },
  { key: 'evaluacion', label: 'Evaluación' },
  { key: 'seguimiento', label: 'Seguimiento' },
  { key: 'comunidad', label: 'Comunidad' },
  { key: 'gestion', label: 'Gestión' },
];

export const ALL_TABS: TabConfig[] = [
  { key: 'info', label: 'Resumen', hint: 'Datos clave y equipo docente', icon: 'home', group: 'inicio' },

  { key: 'anuncios', label: 'Novedades', hint: 'Avisos del profesorado', icon: 'megaphone', group: 'aprender' },
  { key: 'materiales', label: 'Materiales', hint: 'Apuntes y recursos por carpetas', icon: 'folder', group: 'aprender' },
  { key: 'horarios', label: 'Horario', hint: 'Clases y aula', icon: 'calendar', group: 'aprender' },

  { key: 'tareas', label: 'Tareas', hint: 'Entregas pendientes y realizadas', icon: 'clipboard', group: 'evaluacion' },
  { key: 'evaluaciones', label: 'Evaluaciones', hint: 'Exámenes y pruebas puntuables', icon: 'file-text', group: 'evaluacion' },
  { key: 'simulacros', label: 'Simulacros', hint: 'Practica sin que cuente para nota', icon: 'flask', group: 'evaluacion' },
  { key: 'calificaciones', label: 'Calificaciones', studentLabel: 'Mis notas', hint: 'Notas y comentarios', icon: 'star', group: 'evaluacion' },
  { key: 'rubricas', label: 'Rúbricas', studentLabel: 'Criterios de evaluación', hint: 'Cómo se evalúa cada trabajo', icon: 'target', group: 'evaluacion' },

  { key: 'asistencia', label: 'Asistencia', studentLabel: 'Mi asistencia', hint: 'Registro de clases', icon: 'user-check', group: 'seguimiento' },
  { key: 'progreso', label: 'Progreso', studentLabel: 'Mi progreso', hint: 'Avance en la asignatura', icon: 'trending', group: 'seguimiento' },
  { key: 'logros', label: 'Logros', hint: 'Insignias conseguidas', icon: 'award', group: 'seguimiento' },
  { key: 'riesgo', label: 'Alumnos en riesgo', hint: 'Alerta temprana: quién necesita ayuda y por qué', icon: 'alert', group: 'seguimiento', roles: ['ROLE_PROFESOR', 'ROLE_ADMIN'] },

  { key: 'foro', label: 'Foro', studentLabel: 'Foro de clase', hint: 'Dudas y debate', icon: 'message', group: 'comunidad' },
  { key: 'grupos', label: 'Grupos', studentLabel: 'Mi grupo', hint: 'Teoría y prácticas', icon: 'users', group: 'comunidad' },
  { key: 'tutorias', label: 'Tutorías', hint: 'Pide o gestiona citas', icon: 'clock', group: 'comunidad' },

  { key: 'estudiantes', label: 'Estudiantes', hint: 'Matrícula de la asignatura', icon: 'school', group: 'gestion', roles: ['ROLE_ADMIN'] },
];

export function tabLabel(tab: TabConfig, role: Role | null): string {
  return role === 'ROLE_ESTUDIANTE' && tab.studentLabel ? tab.studentLabel : tab.label;
}

export function isTab(value: string | null): value is Tab {
  return !!value && ALL_TABS.some((t) => t.key === value);
}
