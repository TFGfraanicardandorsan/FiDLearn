export interface Carpeta {
  id: number;
  nombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
  padreId: number | null;
  padreNombre: string | null;
}
