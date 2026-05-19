import api from '../../../../../api/client';
import type { Grupo } from '../types';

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