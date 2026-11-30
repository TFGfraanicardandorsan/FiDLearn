import api from '../../../api/client';
import type { Asignatura } from '../types';

export const asignaturasApi = {
  getAll: () => api.get<Asignatura[]>('/asignaturas'),
  /** Asignaturas que imparte o cursa el usuario actual (admin: todas). */
  getMine: () => api.get<Asignatura[]>('/asignaturas/mias'),
  getById: (id: number) => api.get<Asignatura>(`/asignaturas/${id}`),
  search: (q: string) => api.get<Asignatura[]>('/asignaturas/search', { params: { q } }),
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