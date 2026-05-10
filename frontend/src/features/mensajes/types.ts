export interface Mensaje {
  id: number;
  contenido: string;
  fechaEnvio: string;
  leido: boolean;
  remitenteId: number;
  remitenteNombre: string;
  destinatarioId?: number;
  destinatarioNombre?: string;
  asignaturaId: number | null;
  asignaturaNombre: string | null;
  chatGrupoId?: number;
  chatGrupoNombre?: string;
}