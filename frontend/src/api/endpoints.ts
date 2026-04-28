import api from './client';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  Usuario,
  Asignatura,
  Clase,
  ClaseCreateRequest,
  Valoracion,
  Material,
  Anuncio,
  Tarea,
  Entrega,
  ForoTema,
  ForoRespuesta,
  Grupo,
  Carpeta,
  Mensaje,
  Notificacion,
  AsistenciaRecord,
  Progreso,
  Rubrica,
  Logro,
  Grado,
  Sala,
  SalaCreateRequest,
  SalaTokenRequest,
  SalaTokenResponse,
  SalaSesionRequest,
  Incidencia,
  CreateIncidencia,
  HorarioTutoria,
  CreateHorarioTutoria,
  SolicitudTutoria,
  CreateSolicitudTutoria,
  ChatGrupo,
  CreateChatGrupo,
} from '../types';


// ===== Auth =====
export const authApi = {
  login: (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data),
  register: (data: RegisterRequest) => api.post<AuthResponse>('/auth/register', data),
};

// ===== Usuarios =====
export const usuariosApi = {
  getAll: () => api.get<Usuario[]>('/usuarios'),
  getById: (id: number) => api.get<Usuario>(`/usuarios/${id}`),
  me: () => api.get<Usuario>('/usuarios/me'),
  updatePreferences: (data: { easyReadingMode: boolean }) => api.patch<Usuario>('/usuarios/me/preferencias', data),
  search: (q: string) => api.get<Usuario[]>(`/usuarios/search?q=${q}`),
  importCsv: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/usuarios/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ===== Grados =====
export const gradosApi = {
  getAll: () => api.get<Grado[]>('/grados'),
  getPage: (page: number, size: number) => api.get<{ items: Grado[]; total: number }>(`/grados?page=${page}&size=${size}`),
  search: (q: string | undefined, centro: string | undefined, page: number, size: number) => {
    const qp = q ? `q=${encodeURIComponent(q)}` : '';
    const cp = centro ? `centro=${encodeURIComponent(centro)}` : '';
    const params = [qp, cp].filter(Boolean).join('&');
    return api.get<{ items: Grado[]; total: number }>(`/grados/search?${params}${params ? '&' : ''}page=${page}&size=${size}`);
  },
  getCentros: () => api.get<string[]>('/grados/centros'),
  create: (data: Partial<Grado>) => api.post<Grado>('/grados', data),
  importCsv: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<Grado[]>('/grados/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  addAsignatura: (gradoId: number, asigId: number) => api.post<Grado>(`/grados/${gradoId}/asignaturas/${asigId}`),
  removeAsignatura: (gradoId: number, asigId: number) => api.delete<Grado>(`/grados/${gradoId}/asignaturas/${asigId}`),
  createAsignaturaInGrado: (gradoId: number, data: Partial<Asignatura>) => api.post<Grado>(`/grados/${gradoId}/asignaturas`, data),
};

// ===== Asignaturas =====
export const asignaturasApi = {
  getAll: () => api.get<Asignatura[]>('/asignaturas'),
  getById: (id: number) => api.get<Asignatura>(`/asignaturas/${id}`),
  search: (q: string) => api.get<Asignatura[]>(`/asignaturas/search?q=${q}`),
  create: (data: Partial<Asignatura>) => api.post<Asignatura>('/asignaturas', data),
  update: (id: number, data: Partial<Asignatura>) => api.put<Asignatura>(`/asignaturas/${id}`, data),
  delete: (id: number) => api.delete(`/asignaturas/${id}`),
  importCsv: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<Asignatura[]>('/asignaturas/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  importEstudiantesCsv: (asignaturaId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<Asignatura>(`/asignaturas/${asignaturaId}/estudiantes/import-csv`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  addProfesor: (asignaturaId: number, personaId: number) =>
    api.post<Asignatura>(`/asignaturas/${asignaturaId}/profesores/${personaId}`),
  removeProfesor: (asignaturaId: number, personaId: number) =>
    api.delete<Asignatura>(`/asignaturas/${asignaturaId}/profesores/${personaId}`),
  addEstudiante: (asignaturaId: number, personaId: number) =>
    api.post<Asignatura>(`/asignaturas/${asignaturaId}/estudiantes/${personaId}`),
  removeEstudiante: (asignaturaId: number, personaId: number) =>
    api.delete<Asignatura>(`/asignaturas/${asignaturaId}/estudiantes/${personaId}`),
  inscribirse: (asignaturaId: number) =>
    api.post<Asignatura>(`/asignaturas/${asignaturaId}/inscribirse`),
  desinscribirse: (asignaturaId: number) =>
    api.delete<Asignatura>(`/asignaturas/${asignaturaId}/desinscribirse`),
};

// ===== Clases =====
export const clasesApi = {
  getAll: () => api.get<Clase[]>('/clases'),
  getById: (id: number) => api.get<Clase>(`/clases/${id}`),
  getByAlumno: (username: string) => api.get<Clase[]>(`/clases/alumno/${username}`),
  getByProfesor: (username: string) => api.get<Clase[]>(`/clases/profesor/${username}`),
  getByEstado: (estado: string) => api.get<Clase[]>(`/clases/estado/${estado}`),
  create: (data: ClaseCreateRequest) => api.post<Clase>('/clases', data),
  descargarHorarioPdf: (asignaturaId: number) =>
    api.get(`/clases/pdf/asignatura/${asignaturaId}`, { responseType: 'blob' }),
  descargarHorarioCompletoPdf: (asignaturaId: number) =>
    api.get(`/clases/pdf/asignatura/${asignaturaId}/completo`, { responseType: 'blob' }),
};

// ===== Valoraciones (anónimas) =====
export const valoracionesApi = {
  getAll: () => api.get<Valoracion[]>('/valoraciones'),
  getByProfesor: (profesorId: number) => api.get<Valoracion[]>(`/valoraciones/profesor/${profesorId}`),
  getByAsignatura: (asignaturaId: number) => api.get<Valoracion[]>(`/valoraciones/asignatura/${asignaturaId}`),
  getByProfesorAndAsignatura: (profesorId: number, asignaturaId: number) => api.get<Valoracion[]>(`/valoraciones/profesor/${profesorId}/asignatura/${asignaturaId}`),
  getPromedio: (profesorId: number) => api.get<{ promedio: number }>(`/valoraciones/profesor/${profesorId}/promedio`),
  create: (data: Partial<Valoracion>) => api.post<Valoracion>('/valoraciones', data),
  delete: (id: number) => api.delete(`/valoraciones/${id}`),
};

// ===== Incidencias =====
export const incidenciasApi = {
  getAll: () => api.get<Incidencia[]>('/incidencias'),
  getById: (id: number) => api.get<Incidencia>(`/incidencias/${id}`),
  create: (data: CreateIncidencia) => api.post<Incidencia>('/incidencias', data),
  addComentario: (id: number, comentario: string) => api.post<Incidencia>(`/incidencias/${id}/comentarios`, { comentario }),
  addAdjunto: (id: number, url: string, filename: string) => api.post<Incidencia>(`/incidencias/${id}/adjuntos`, { url, filename }),
  updateStatus: (id: number, status: string) => api.put<Incidencia>(`/incidencias/${id}/status?status=${status}`),
  updatePriority: (id: number, priority: string) => api.put<Incidencia>(`/incidencias/${id}/priority?priority=${priority}`),
  updateTags: (id: number, tags: string) => api.put<Incidencia>(`/incidencias/${id}/tags`, { tags }),
};

// ===== Tutorías =====
export const tutoriasApi = {
  // Horarios (office-hours windows published by teachers)
  getHorariosByAsignatura: (asignaturaId: number) =>
    api.get<HorarioTutoria[]>(`/tutorias/horarios/asignatura/${asignaturaId}`),
  getMisHorarios: () =>
    api.get<HorarioTutoria[]>('/tutorias/horarios/mis-horarios'),
  crearHorario: (data: CreateHorarioTutoria) =>
    api.post<HorarioTutoria>('/tutorias/horarios', data),
  deleteHorario: (id: number) =>
    api.delete(`/tutorias/horarios/${id}`),

  // Solicitudes (bookings by students)
  getMisSolicitudes: () =>
    api.get<SolicitudTutoria[]>('/tutorias/solicitudes/mis-solicitudes'),
  getMisReuniones: () =>
    api.get<SolicitudTutoria[]>('/tutorias/solicitudes/mis-reuniones'),
  getSolicitudesByHorario: (horarioId: number) =>
    api.get<SolicitudTutoria[]>(`/tutorias/solicitudes/horario/${horarioId}`),
  getSolicitudesByAsignatura: (asignaturaId: number) =>
    api.get<SolicitudTutoria[]>(`/tutorias/solicitudes/asignatura/${asignaturaId}`),
  solicitarTutoria: (data: CreateSolicitudTutoria) =>
    api.post<SolicitudTutoria>('/tutorias/solicitudes', data),
  confirmarSolicitud: (id: number) =>
    api.patch<SolicitudTutoria>(`/tutorias/solicitudes/${id}/confirmar`),
  cancelarSolicitud: (id: number) =>
    api.patch<SolicitudTutoria>(`/tutorias/solicitudes/${id}/cancelar`),
};

// ===== Materiales =====
export const materialesApi = {
  getAll: () => api.get<Material[]>('/materiales'),
  getById: (id: number) => api.get<Material>(`/materiales/${id}`),
  getByAutor: (autorId: number) => api.get<Material[]>(`/materiales/autor/${autorId}`),
  getMisMateriales: () => api.get<Material[]>('/materiales/mis-materiales'),
  getByAsignatura: (asignaturaId: number) => api.get<Material[]>(`/materiales/asignatura/${asignaturaId}`),
  search: (q: string) => api.get<Material[]>(`/materiales/search?q=${q}`),
  create: (data: Partial<Material>) => api.post<Material>('/materiales', data),
  update: (id: number, data: Partial<Material>) => api.put<Material>(`/materiales/${id}`, data),
  delete: (id: number) => api.delete(`/materiales/${id}`),
};

// ===== Admin =====
export const adminApi = {
  cancelarClase: (id: number) => api.patch<Clase>(`/admin/clases/${id}/cancelar`),
};

// ===== Anuncios =====
export const anunciosApi = {
  getByAsignatura: (asignaturaId: number) => api.get<Anuncio[]>(`/anuncios/asignatura/${asignaturaId}`),
  getById: (id: number) => api.get<Anuncio>(`/anuncios/${id}`),
  create: (data: Partial<Anuncio>) => api.post<Anuncio>('/anuncios', data),
  delete: (id: number) => api.delete(`/anuncios/${id}`),
  getAllForUser: () => api.get<Anuncio[]>(`/anuncios/mis-anuncios`),
};

// ===== Tareas =====
export const tareasApi = {
  getByAsignatura: (asignaturaId: number) => api.get<Tarea[]>(`/tareas/asignatura/${asignaturaId}`),
  getById: (id: number) => api.get<Tarea>(`/tareas/${id}`),
  create: (data: Partial<Tarea>) => api.post<Tarea>('/tareas', data),
  delete: (id: number) => api.delete(`/tareas/${id}`),
};

// ===== Entregas =====
export const entregasApi = {
  getByTarea: (tareaId: number) => api.get<Entrega[]>(`/entregas/tarea/${tareaId}`),
  getMisEntregas: () => api.get<Entrega[]>('/entregas/mis-entregas'),
  submit: (data: Partial<Entrega>) => api.post<Entrega>('/entregas', data),
  calificar: (id: number, calificacion: number, comentario?: string) =>
    api.patch<Entrega>(`/entregas/${id}/calificar?calificacion=${calificacion}${comentario ? '&comentario=' + encodeURIComponent(comentario) : ''}`),
};

// ===== Foro =====
export const foroApi = {
  getTemasByAsignatura: (asignaturaId: number) => api.get<ForoTema[]>(`/foro/asignatura/${asignaturaId}`),
  getTemaById: (id: number) => api.get<ForoTema>(`/foro/temas/${id}`),
  createTema: (data: Partial<ForoTema>) => api.post<ForoTema>('/foro/temas', data),
  createRespuesta: (data: Partial<ForoRespuesta>) => api.post<ForoRespuesta>('/foro/respuestas', data),
  deleteTema: (id: number) => api.delete(`/foro/temas/${id}`),
  deleteRespuesta: (id: number) => api.delete(`/foro/respuestas/${id}`),
};

// ===== Grupos =====
export const gruposApi = {
  getByAsignatura: (asignaturaId: number) => api.get<Grupo[]>(`/grupos/asignatura/${asignaturaId}`),
  getById: (id: number) => api.get<Grupo>(`/grupos/${id}`),
  create: (data: Partial<Grupo>) => api.post<Grupo>('/grupos', data),
  update: (id: number, data: Partial<Grupo>) => api.put<Grupo>(`/grupos/${id}`, data),
  delete: (id: number) => api.delete(`/grupos/${id}`),
  addMiembro: (grupoId: number, personaId: number) =>
    api.post<Grupo>(`/grupos/${grupoId}/miembros/${personaId}`),
  removeMiembro: (grupoId: number, personaId: number) =>
    api.delete<Grupo>(`/grupos/${grupoId}/miembros/${personaId}`),
  toggleInscribible: (grupoId: number) =>
    api.patch<Grupo>(`/grupos/${grupoId}/inscribible`),
  selfEnrol: (grupoId: number) =>
    api.post<Grupo>(`/grupos/${grupoId}/inscribirse`),
  selfUnenrol: (grupoId: number) =>
    api.delete<Grupo>(`/grupos/${grupoId}/desinscribirse`),
};

// ===== Carpetas =====
export const carpetasApi = {
  getByAsignatura: (asignaturaId: number) => api.get<Carpeta[]>(`/carpetas/asignatura/${asignaturaId}`),
  getRootByAsignatura: (asignaturaId: number) => api.get<Carpeta[]>(`/carpetas/asignatura/${asignaturaId}/root`),
  getSubcarpetas: (id: number) => api.get<Carpeta[]>(`/carpetas/${id}/subcarpetas`),
  getById: (id: number) => api.get<Carpeta>(`/carpetas/${id}`),
  create: (data: Partial<Carpeta>) => api.post<Carpeta>('/carpetas', data),
  update: (id: number, data: Partial<Carpeta>) => api.put<Carpeta>(`/carpetas/${id}`, data),
  delete: (id: number) => api.delete(`/carpetas/${id}`),
};

// ===== Mensajes =====
export const mensajesApi = {
  getAll: function () { return api.get<Mensaje[]>('/mensajes'); },
  getConversacion: function (userId: number) { return api.get<Mensaje[]>('/mensajes/conversacion/' + userId); },
  getMensajesGrupo: function (grupoId: number) { return api.get<Mensaje[]>('/mensajes/grupo/' + grupoId); },
  countNoLeidos: function () { return api.get<{ count: number }>('/mensajes/no-leidos/count'); },
  enviar: function (data: Partial<Mensaje>) { return api.post<Mensaje>('/mensajes', data); },
  marcarLeidos: function (userId: number) { return api.patch('/mensajes/conversacion/' + userId + '/leer'); },
  getOnlineUsers: function () { return api.get<number[]>('/mensajes/online'); },
};

export const chatGruposApi = {
  getMisGrupos: function () { return api.get<ChatGrupo[]>('/chat-grupos'); },
  crearGrupo: function (data: CreateChatGrupo) { return api.post<ChatGrupo>('/chat-grupos', data); },
};

// ===== Notificaciones =====
export const notificacionesApi = {
  getAll: function () { return api.get<Notificacion[]>('/notificaciones'); },
  getNoLeidas: function () { return api.get<Notificacion[]>('/notificaciones/no-leidas'); },
  countNoLeidas: function () { return api.get<{ count: number }>('/notificaciones/no-leidas/count'); },
  marcarLeida: function (id: number) { return api.patch('/notificaciones/' + id + '/leer'); },
  marcarTodasLeidas: function () { return api.patch('/notificaciones/leer-todas'); },
};

// ===== Asistencia =====
export const asistenciaApi = {
  getByAsignatura: function (asignaturaId: number) { return api.get<AsistenciaRecord[]>('/asistencia/asignatura/' + asignaturaId); },
  getByFecha: function (asignaturaId: number, fecha: string) { return api.get<AsistenciaRecord[]>('/asistencia/asignatura/' + asignaturaId + '/fecha/' + fecha); },
  getByEstudiante: function (estudianteId: number, asignaturaId: number) { return api.get<AsistenciaRecord[]>('/asistencia/estudiante/' + estudianteId + '/asignatura/' + asignaturaId); },
  registrar: function (data: Partial<AsistenciaRecord>) { return api.post<AsistenciaRecord>('/asistencia', data); },
  registrarLote: function (data: Partial<AsistenciaRecord>[]) { return api.post('/asistencia/lote', data); },
};

// ===== Progreso =====
export const progresoApi = {
  getByAsignatura: function (asignaturaId: number) { return api.get<Progreso>('/progreso/asignatura/' + asignaturaId); },
  getGlobal: function () { return api.get<Progreso[]>('/progreso/global'); },
};

// ===== Rubricas =====
export const rubricasApi = {
  getByTarea: function (tareaId: number) { return api.get<Rubrica>('/rubricas/tarea/' + tareaId); },
  getById: function (id: number) { return api.get<Rubrica>('/rubricas/' + id); },
  crear: function (data: Partial<Rubrica>) { return api.post<Rubrica>('/rubricas', data); },
  eliminar: function (id: number) { return api.delete('/rubricas/' + id); },
};

// ===== Logros =====
export const logrosApi = {
  getAll: function () { return api.get<Logro[]>('/logros'); },
  getMisLogros: function () { return api.get<Logro[]>('/logros/mis-logros'); },
  getByAsignatura: function (asignaturaId: number) { return api.get<Logro[]>('/logros/asignatura/' + asignaturaId); },
  getGenerales: function () { return api.get<Logro[]>('/logros/generales'); },
  crear: function (data: Partial<Logro>) { return api.post<Logro>('/logros', data); },
};

// ===== Archivos =====
export const archivosApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<{ url: string }>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ===== Salas =====
export const salasApi = {
  listarPorAsignatura: (asignaturaId: number) =>
    api.get<Sala[]>(`/salas/asignaturas/${asignaturaId}`),
  crear: (data: SalaCreateRequest) => api.post<Sala[]>('/salas', data),
  generarToken: (data: SalaTokenRequest) => api.post<SalaTokenResponse>('/salas/token', data),
  marcarIngreso: (data: SalaSesionRequest) =>
    api.post<void>('/salas/token/join', null, { params: data }),
  marcarSalida: (data: SalaSesionRequest) =>
    api.post<void>('/salas/token/leave', null, { params: data }),
};
