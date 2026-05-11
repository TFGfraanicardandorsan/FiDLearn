export interface ForoTema {
  id: number;
  titulo: string;
  contenido: string;
  fechaCreacion: string;
  fijado: boolean;
  asignaturaId: number;
  asignaturaNombre: string;
  autorId: number;
  autorNombre: string;
  totalRespuestas: number;
  respuestas: ForoRespuesta[];
}

export interface ForoRespuesta {
  id: number;
  contenido: string;
  fechaCreacion: string;
  temaId: number;
  autorId: number;
  autorNombre: string;
}