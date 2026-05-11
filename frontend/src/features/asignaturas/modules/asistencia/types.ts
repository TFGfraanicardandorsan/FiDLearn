export interface AsistenciaRecord {
  id: number;
  fecha: string;
  estado: string;
  observacion: string | null;
  estudianteId: number;
  estudianteNombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
  registradoPorId: number;
  registradoPorNombre: string;
}