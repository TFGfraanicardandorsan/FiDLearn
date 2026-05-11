export interface Tarea {
  id: number;
  titulo: string;
  descripcion: string;
  fechaCreacion: string;
  fechaEntrega: string;
  puntuacionMaxima: number;
  tipoTarea: string; // TAREA | EVALUACION | SIMULACRO
  asignaturaId: number;
  asignaturaNombre: string;
  creadorId: number;
  creadorNombre: string;
  totalEntregas: number;
}