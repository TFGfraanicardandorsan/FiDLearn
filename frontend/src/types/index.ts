// ===== Entities =====

// ===== Grupo (Group) =====
export interface Grupo {
  id: number;
  nombre: string;
  tipo: string; // TEORIA | PRACTICA
  inscribible: boolean;
  asignaturaId: number;
  asignaturaNombre: string;
  miembroIds: number[];
}

// ===== Carpeta (Folder) =====
export interface Carpeta {
  id: number;
  nombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
  padreId: number | null;
  padreNombre: string | null;
}

// ===== Tarea (Assignment) =====
export interface Tarea {
  id: number;
  titulo: string;
  descripcion: string;
  fechaCreacion: string;
  fechaEntrega: string;
  puntuacionMaxima: number;
  tipoTarea: string; // TAREA | EVALUACION | SIMULACRO
  asignaturaId: number;
  asignaturaNombre: string;
  creadorId: number;
  creadorNombre: string;
  totalEntregas: number;
}

// ===== Entrega (Submission) =====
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

// ===== Foro (Forum) =====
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

// ===== Progreso (Progress) =====
export interface Progreso {
  asignaturaId: number;
  asignaturaNombre: string;
  totalTareas: number;
  tareasEntregadas: number;
  tareasCalificadas: number;
  promedioCalificaciones: number;
  totalClases: number;
  clasesAsistidas: number;
  porcentajeAsistencia: number;
  porcentajeProgreso: number;
}

// ===== Rubrica =====
export interface Rubrica {
  id: number;
  nombre: string;
  descripcion: string;
  tareaId: number;
  tareaTitulo: string;
  criterios: CriterioRubrica[];
}

export interface CriterioRubrica {
  id?: number;
  nombre: string;
  descripcion: string;
  puntuacionMaxima: number;
  orden?: number;
  nivelExcelente: string;
  nivelBueno: string;
  nivelSuficiente: string;
  nivelInsuficiente: string;
}