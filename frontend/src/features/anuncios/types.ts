export interface Anuncio {
  id: number;
  titulo: string;
  contenido: string;
  fechaCreacion: string;
  importante: boolean;
  // Destinatarios agrupados
  gradoId?: number;
  gradoNombre?: string;
  asignaturaId?: number;
  asignaturaNombre?: string;
  grupoId?: number;
  grupoNombre?: string;
  esGeneral?: boolean;
  // Autor
  autorId: number;
  autorNombre: string;
}