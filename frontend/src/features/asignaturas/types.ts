import type { ProfesorDetalle } from '../asignaturas/modules/profesores/types';
export interface Asignatura {
  id: number;
  nombre: string;
  siglas: string;
  descripcion: string;
  url?: string;
  aula?: string;
  creadorId?: number;
  creadorNombre?: string;
  profesorIds: number[];
  profesoresDetalle?: ProfesorDetalle[];
  estudianteIds: number[];
  gradoId: number;
  gradoNombre?: string;
}
