// ===== Auth =====
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono?: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  role: string;
  easyReadingMode: boolean;
}

// ===== FiDQuest =====
export type EstadoProcesamientoDocumentoFidquest = 'SUBIDO' | 'PROCESANDO' | 'LISTO' | 'FALLIDO';
export type EstadoIndexacionFidquest = 'PENDIENTE' | 'INDEXANDO' | 'INDEXADO' | 'INDEXADO_CON_ERRORES' | 'FALLIDO';
export type EstadoPartidaFidquest = 'CREADA' | 'JUGANDO' | 'COMPLETADA' | 'FALLADA' | 'PLANTADA';
export type TipoComodinFidquest = 'CINCUENTA_POR_CIENTO' | 'REVELAR_CORRECTA' | 'PORCENTAJES';

export interface FidquestQuestionOptionView {
  etiqueta: string;
  texto: string;
}

export interface FidquestQuestionView {
  pregunta: string;
  opciones: FidquestQuestionOptionView[];
  explicacion?: string | null;
}

export interface FidquestDocumentoIngestaResponse {
  documentoId: number;
  nombreOriginal: string;
  numeroPaginas: number;
  chunksGenerados: number;
  estadoProcesamiento: EstadoProcesamientoDocumentoFidquest;
  estadoIndexacion: EstadoIndexacionFidquest;
  duplicado: boolean;
}

export interface CrearCuestionarioFidquestRequest {
  documentoId: number;
  titulo?: string;
  totalPreguntasObjetivo?: number;
}

export interface CuestionarioFidquestView {
  id: number;
  documentoId: number;
  titulo: string;
  totalPreguntasObjetivo: number;
  totalPreguntasGeneradas: number;
  activo: boolean;
  fechaGeneracion: string;
}

export interface FidquestDocumentoStatusView {
  documentoId: number;
  nombreOriginal: string;
  estadoProcesamiento: EstadoProcesamientoDocumentoFidquest;
  estadoIndexacion: EstadoIndexacionFidquest;
  chunksGenerados: number;
  cuestionariosActivos: number;
  cuestionarioActivoId: number | null;
  cuestionarioActivoTitulo: string | null;
  fechaSubida: string;
  fechaProcesado: string | null;
}

export interface PartidaFidquestView {
  partidaId: number;
  cuestionarioId: number;
  documentoId: number;
  asignaturaId: number | null;
  estado: EstadoPartidaFidquest;
  nivelActual: number;
  preguntaActualNumero: number;
  puntosAcumulados: number;
  puntosFinales: number;
  multiplicadorActual: number;
  totalPreguntas: number;
  preguntasRestantes: number;
  preguntaActual: FidquestQuestionView | null;
  fechaInicio: string;
  fechaFin: string | null;
  comodinesUsados: number;
  comodinesUsadosTipos: TipoComodinFidquest[];
}

export interface RespuestaPartidaFidquestView {
  partida: PartidaFidquestView;
  correcta: boolean;
  puntosOtorgados: number | null;
  tiempoRespuestaMs: number | null;
  explicacion: string | null;
  siguientePregunta: FidquestQuestionView | null;
}

export interface ComodinPartidaFidquestView {
  partida: PartidaFidquestView;
  tipo: TipoComodinFidquest;
  efecto: Record<string, unknown>;
}

// ===== Entities =====
export interface Usuario {
  id: number;
  username: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  role: string;
  puntuacion: number;
  avatar: string | null;
  easyReadingMode: boolean;
  gradoId?: number;
  gradoNombre?: string;
}

export type CursoAcademico =
  | 'PRIMERO'
  | 'SEGUNDO'
  | 'TERCERO'
  | 'CUARTO'
  | 'QUINTO'
  | '2025/2026'
  | '2026/2027'
  | '2027/2028';

export interface Grado {
  id: number;
  nombre: string;
  cursoAcademico: CursoAcademico;
  centroImparticion?: string;
  asignaturaIds: number[];
}

export interface Asignatura {
  id: number;
  nombre: string;
  siglas: string;
  descripcion: string;
  url?: string;
  aula?: string;
  creadorId?: number;
  creadorNombre?: string;
  profesorIds: number[];
  profesoresDetalle?: ProfesorDetalle[];
  estudianteIds: number[];
  gradoId: number;
  gradoNombre?: string;
}

export interface ProfesorDetalle {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
}

export interface Clase {
  id: number;
  horaComienzo: string;
  horaFin: string;
  aceptacionAlumno: boolean;
  aceptacionProfesor: boolean;
  alumnoId: number;
  alumnoNombre: string;
  profesorId: number;
  profesorNombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
}

export interface ClaseCreateRequest {
  horaComienzo: string;
  horaFin: string;
  alumnoId: number;
  profesorId: number;
  asignaturaId: number;
}

export interface Valoracion {
  id: number;
  puntuacion: number;
  comentario: string;
  puntosMejora: string;
  fechaCreacion: string;
  profesorId: number;
  profesorNombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
  // Anónima: sin datos del alumno
}

// ===== Material =====
export interface Material {
  id: number;
  titulo: string;
  descripcion: string;
  urlRecurso: string;
  tipo: string;
  fechaCreacion: string;
  autorId: number;
  autorNombre: string;
  asignaturaId: number | null;
  asignaturaNombre: string | null;
  carpetaId: number | null;
  carpetaNombre: string | null;
}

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

// ===== Anuncio (Announcement) =====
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

// ===== Incidencias =====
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


// ===== Tutorías =====
export interface HorarioTutoria {
  id: number;
  titulo: string | null;
  diasSemana: string[]; // e.g. ["MONDAY", "WEDNESDAY"]
  horaInicio: string; // HH:mm:ss
  horaFin: string;
  fechaInicio: string; // yyyy-MM-dd
  fechaFin: string;
  duracionMaximaMinutos: number | null;
  asignaturaId: number;
  asignaturaNombre: string;
  profesorId: number;
  profesorNombre: string;
  solicitudes: SolicitudTutoria[];
}

export interface CreateHorarioTutoria {
  titulo?: string;
  diasSemana: string[];
  horaInicio: string;
  horaFin: string;
  fechaInicio: string;
  fechaFin: string;
  duracionMaximaMinutos?: number | null;
  asignaturaId: number;
}

export interface SolicitudTutoria {
  id: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA';
  horarioId: number;
  estudianteId: number;
  estudianteNombre: string;
  profesorId: number;
  profesorNombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
  createdAt: string;
}

export interface CreateSolicitudTutoria {
  horarioId: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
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

// ===== API Error =====
export interface ApiError {
  timestamp: string;
  message: string;
  status: number;
  errors?: Record<string, string>;
}

// ===== Mensaje (Message) =====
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

// ===== Notificacion =====
export interface Notificacion {
  id: number;
  titulo: string;
  mensaje: string;
  tipo: string;
  fechaCreacion: string;
  leida: boolean;
  enlace: string | null;
  usuarioId: number;
}

// ===== Asistencia (Attendance) =====
export interface AsistenciaRecord {
  id: number;
  fecha: string;
  estado: string;
  observacion: string | null;
  estudianteId: number;
  estudianteNombre: string;
  asignaturaId: number;
  asignaturaNombre: string;
  registradoPorId: number;
  registradoPorNombre: string;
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

// ===== Logro (Achievement) =====
export interface Logro {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  icono: string;
  categoria: string;
  valorObjetivo: number;
  asignaturaId?: number;
  asignaturaNombre?: string;
  obtenido: boolean;
  fechaObtenido?: string | null;
}
// ======== Salas =======

export interface SalaAsignacion {
  personaId: number;
  personaNombre: string;
  rol: Usuario['role'];
  estado: EstadoAsignacion;
  moderador: boolean;
  asignadoEn: string;
}

export interface Sala {
  id: number;
  salaId: string;
  titulo: string;
  estado: EstadoSala;
  capacidad: number;
  porcentajeActivo: number;
  esSalaProfesor: boolean;
  jitsiRoom: string;
  horaInicio: string;
  horaFin: string;
  profesor?: Usuario;
  moderador?: Usuario;
  asignaciones: SalaAsignacion[];
}

export interface SalaCreateRequest {
  asignaturaId: number;
  profesorId: number;
  porcentajeSalas: number;
  alumnosEstimados?: number;
  horaInicio: string;
  horaFin: string;
  tituloBase?: string;
  capacidadPorSala?: number;
  crearSalaProfesor?: boolean;
  crearSalasEstudio?: boolean;
}

export interface SalaTokenRequest {
  salaId: number;
  personaId: number;
  ipSolicitada?: string;
}

export interface SalaSesionRequest {
  salaId: number;
  personaId: number;
}

export interface SalaTokenResponse {
  token: string;
  expiraEn: string;
  roomId: string;
  jitsiRoom: string;
  salaId: number;
  moderador: boolean;
}

export type EstadoSala = 'CREADA' | 'ABIERTA' | 'CERRADA';
export type EstadoAsignacion = 'PENDIENTE' | 'UNIDO' | 'ABANDONADO';