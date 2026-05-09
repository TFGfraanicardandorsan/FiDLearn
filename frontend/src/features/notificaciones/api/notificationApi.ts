import api from '../../../api/client';
import type { Notificacion } from '../types';

export const notificationApi = {
  getAll: () => api.get<Notificacion[]>('/notificaciones'),
  getNoLeidas: () => api.get<Notificacion[]>('/notificaciones/no-leidas'),
  countNoLeidas: () => api.get<{ count: number }>('/notificaciones/no-leidas/count'),
  marcarLeida: (id: number) => api.patch(`/notificaciones/${id}/leer`),
  marcarTodasLeidas: () => api.patch('/notificaciones/leer-todas'),
};
