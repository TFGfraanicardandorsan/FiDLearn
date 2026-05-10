export interface Clase {
  id: number;
  horaComienzo: string;
  horaFin: string;
  aceptacionAlumno: boolean;
  aceptacionProfesor: boolean;
  alumnoId: number;
  alumnoNombre: string;
  profesorId: number;
  profesorNombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
}

export interface ClaseCreateRequest {
  horaComienzo: string;
  horaFin: string;
  alumnoId: number;
  profesorId: number;
  asignaturaId: number;
}