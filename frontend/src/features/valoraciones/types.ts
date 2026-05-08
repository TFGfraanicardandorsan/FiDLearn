// Anónima: sin datos del alumno
export interface Valoracion {
  id: number;
  puntuacion: number;
  comentario: string;
  puntosMejora: string;
  fechaCreacion: string;
  profesorId: number;
  profesorNombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
}