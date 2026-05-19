export interface Progreso {
  asignaturaId: number;
  asignaturaNombre: string;
  totalTareas: number;
  tareasEntregadas: number;
  tareasCalificadas: number;
  promedioCalificaciones: number;
  totalClases: number;
  clasesAsistidas: number;
  porcentajeAsistencia: number;
  porcentajeProgreso: number;
}