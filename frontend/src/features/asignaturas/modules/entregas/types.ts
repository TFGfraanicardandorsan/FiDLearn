export interface Entrega {
  id: number;
  contenido: string;
  urlAdjunto: string;
  fechaEntrega: string;
  calificacion: number | null;
  comentarioProfesor: string | null;
  tareaId: number;
  tareaTitulo: string;
  estudianteId: number;
  estudianteNombre: string;
}