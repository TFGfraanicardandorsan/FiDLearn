import api from '../../../api/client';
import { Valoracion } from '../types';

export const valoracionesApi = {
  getAll: () => api.get<Valoracion[]>('/valoraciones'),
  getByProfesor: (profesorId: number) => api.get<Valoracion[]>(`/valoraciones/profesor/${profesorId}`),
  getByAsignatura: (asignaturaId: number) => api.get<Valoracion[]>(`/valoraciones/asignatura/${asignaturaId}`),
  getByProfesorAndAsignatura: (profesorId: number, asignaturaId: number) => api.get<Valoracion[]>(`/valoraciones/profesor/${profesorId}/asignatura/${asignaturaId}`),
  getPromedio: (profesorId: number) => api.get<{ promedio: number }>(`/valoraciones/profesor/${profesorId}/promedio`),
  create: (data: Partial<Valoracion>) => api.post<Valoracion>('/valoraciones', data),
  delete: (id: number) => api.delete(`/valoraciones/${id}`),
};