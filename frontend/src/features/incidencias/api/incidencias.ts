import api from '../../../api/client';
import type { Incidencia, CreateIncidencia } from '../types';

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