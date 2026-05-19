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
  estudianteIds: number[];
  gradoId: number;
  gradoNombre?: string;
}
