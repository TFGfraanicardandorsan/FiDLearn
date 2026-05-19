import api from '../../../../../api/client';
import type { Entrega } from '../types';

export const entregasApi = {
  getByTarea: (tareaId: number) => api.get<Entrega[]>(`/entregas/tarea/${tareaId}`),
  getMisEntregas: () => api.get<Entrega[]>('/entregas/mis-entregas'),
  submit: (data: Partial<Entrega>) => api.post<Entrega>('/entregas', data),
  calificar: (id: number, calificacion: number, comentario?: string) =>
    api.patch<Entrega>(`/entregas/${id}/calificar?calificacion=${calificacion}${comentario ? '&comentario=' + encodeURIComponent(comentario) : ''}`),
};

// ===== Archivos Para Entrega =====
export const archivosApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<{ url: string }>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};