import api from '../../../../../api/client';
import type { Tarea } from '../types';

export const tareasApi = {
  getByAsignatura: (asignaturaId: number) => api.get<Tarea[]>(`/tareas/asignatura/${asignaturaId}`),
  getById: (id: number) => api.get<Tarea>(`/tareas/${id}`),
  create: (data: Partial<Tarea>) => api.post<Tarea>('/tareas', data),
  delete: (id: number) => api.delete(`/tareas/${id}`),
};