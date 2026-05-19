import api from '../../../api/client';
import type { Grado } from '../types';
import type { Asignatura } from '../../asignaturas/types';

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