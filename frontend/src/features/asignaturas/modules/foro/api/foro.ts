import api from '../../../../../api/client';
import type { ForoTema, ForoRespuesta } from '../types';

export const foroApi = {
  getTemasByAsignatura: (asignaturaId: number) => api.get<ForoTema[]>(`/foro/asignatura/${asignaturaId}`),
  getTemaById: (id: number) => api.get<ForoTema>(`/foro/temas/${id}`),
  createTema: (data: Partial<ForoTema>) => api.post<ForoTema>('/foro/temas', data),
  createRespuesta: (data: Partial<ForoRespuesta>) => api.post<ForoRespuesta>('/foro/respuestas', data),
  deleteTema: (id: number) => api.delete(`/foro/temas/${id}`),
  deleteRespuesta: (id: number) => api.delete(`/foro/respuestas/${id}`),
};