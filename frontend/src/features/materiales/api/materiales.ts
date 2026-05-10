import type { Material } from '../types';
import api from '../../../api/client';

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
