import api from './client';
import type { Tarea,Entrega,ForoTema,ForoRespuesta,Grupo,Carpeta,Progreso,Rubrica,HorarioTutoria,
  CreateHorarioTutoria,SolicitudTutoria,CreateSolicitudTutoria } from '../types';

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

// ===== Archivos Para Entrega =====
export const archivosApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<{ url: string }>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};