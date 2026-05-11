export interface Grupo {
  id: number;
  nombre: string;
  tipo: string; // TEORIA | PRACTICA
  inscribible: boolean;
  asignaturaId: number;
  asignaturaNombre: string;
  miembroIds: number[];
}