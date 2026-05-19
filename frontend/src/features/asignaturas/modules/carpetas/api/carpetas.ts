import api from '../../../../../api/client';
import type { Carpeta } from '../types';

export const carpetasApi = {
  getByAsignatura: (asignaturaId: number) => api.get<Carpeta[]>(`/carpetas/asignatura/${asignaturaId}`),
  getRootByAsignatura: (asignaturaId: number) => api.get<Carpeta[]>(`/carpetas/asignatura/${asignaturaId}/root`),
  getSubcarpetas: (id: number) => api.get<Carpeta[]>(`/carpetas/${id}/subcarpetas`),
  getById: (id: number) => api.get<Carpeta>(`/carpetas/${id}`),
  create: (data: Partial<Carpeta>) => api.post<Carpeta>('/carpetas', data),
  update: (id: number, data: Partial<Carpeta>) => api.put<Carpeta>(`/carpetas/${id}`, data),
  delete: (id: number) => api.delete(`/carpetas/${id}`),
};