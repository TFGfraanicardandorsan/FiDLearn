export interface IncidenciaAdjunto {
  id: number;
  url: string;
  nombreArchivo: string;
}

export interface IncidenciaComentario {
  id: number;
  comentario: string;
  creadorId: number;
  creadorNombre: string;
  createdAt: string;
}

export interface Incidencia {
  id: number;
  titulo: string;
  descripcion: string;
  status: 'ABIERTA' | 'EN_PROGRESO' | 'RESUELTA';
  priority: 'BAJA' | 'MEDIA' | 'ALTA';
  etiquetas: string;
  creadorId: number;
  creadorNombre: string;
  creadorUsername: string;
  createdAt: string;
  updatedAt: string;
  comentarios: IncidenciaComentario[];
  adjuntos: IncidenciaAdjunto[];
}

export interface CreateIncidencia {
  titulo: string;
  descripcion: string;
  priority: 'BAJA' | 'MEDIA' | 'ALTA';
  etiquetas: string;
}