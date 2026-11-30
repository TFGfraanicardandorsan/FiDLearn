export interface CardConfig {
  label: string;
  value: number;
  to: string;
  color: string;
}

export interface Stats {
  asignaturas: number;
  usuarios: number;
  clases: number;
  materiales: number;
}

export interface UpcomingItem {
  id: number;
  titulo: string;
  fecha: string;
  tipo: string;
  asignatura: string;
  asignaturaId: number;
}
