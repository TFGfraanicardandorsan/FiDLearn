import api from '../../../api/client';
import { Anuncio } from '../types';

export const anunciosApi = {
  getByAsignatura: (asignaturaId: number) => api.get<Anuncio[]>(`/anuncios/asignatura/${asignaturaId}`),
  getById: (id: number) => api.get<Anuncio>(`/anuncios/${id}`),
  create: (data: Partial<Anuncio>) => api.post<Anuncio>('/anuncios', data),
  delete: (id: number) => api.delete(`/anuncios/${id}`),
  getAllForUser: () => api.get<Anuncio[]>(`/anuncios/mis-anuncios`),
};