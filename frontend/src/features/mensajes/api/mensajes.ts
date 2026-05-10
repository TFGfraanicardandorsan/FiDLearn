import api from '../../../api/client';
import type { Mensaje } from '../types';

export const mensajesApi = {
  getAll: function () { return api.get<Mensaje[]>('/mensajes'); },
  getConversacion: function (userId: number) { return api.get<Mensaje[]>('/mensajes/conversacion/' + userId); },
  getMensajesGrupo: function (grupoId: number) { return api.get<Mensaje[]>('/mensajes/grupo/' + grupoId); },
  countNoLeidos: function () { return api.get<{ count: number }>('/mensajes/no-leidos/count'); },
  enviar: function (data: Partial<Mensaje>) { return api.post<Mensaje>('/mensajes', data); },
  marcarLeidos: function (userId: number) { return api.patch('/mensajes/conversacion/' + userId + '/leer'); },
  getOnlineUsers: function () { return api.get<number[]>('/mensajes/online'); },
};
