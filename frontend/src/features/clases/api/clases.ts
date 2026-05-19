import api from '../../../api/client';
import type { Clase, ClaseCreateRequest } from '../types';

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
  // ===== Admin =====
  cancelarClase: (id: number) => api.patch<Clase>(`/admin/clases/${id}/cancelar`),
};
