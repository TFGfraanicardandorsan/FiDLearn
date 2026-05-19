export interface UsuarioGrupoDTO {
  id: number;
  nombreCompleto: string;
  avatar: string | null;
}

export interface ChatGrupo {
  id: number;
  nombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
  creadorId: number;
  creadorNombre: string;
  fechaCreacion: string;
  miembros: UsuarioGrupoDTO[];
}

export interface CreateChatGrupo {
  nombre: string;
  asignaturaId: number;
  miembroIds: number[];
}