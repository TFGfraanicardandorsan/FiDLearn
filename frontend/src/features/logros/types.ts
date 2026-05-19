export const LOGRO_CATEGORIES = ['TODOS', 'ACADEMICO', 'SOCIAL', 'ASISTENCIA', 'ESPECIAL'] as const;

export type LogroFilter = (typeof LOGRO_CATEGORIES)[number];

export const LOGRO_CATEGORY_LABELS: Record<LogroFilter, string> = {
  TODOS: 'Todos',
  ACADEMICO: 'Académicos',
  SOCIAL: 'Sociales',
  ASISTENCIA: 'Asistencia',
  ESPECIAL: 'Especiales',
};

export interface Logro {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  icono: string;
  categoria: string;
  valorObjetivo: number;
  asignaturaId?: number;
  asignaturaNombre?: string;
  obtenido: boolean;
  fechaObtenido?: string | null;
}