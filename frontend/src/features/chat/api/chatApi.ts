import api from '../../../api/client';
import type { ChatGrupo, CreateChatGrupo } from '../types';

export const chatGruposApi = {
  getMisGrupos: function () { return api.get<ChatGrupo[]>('/chat-grupos'); },
  crearGrupo: function (data: CreateChatGrupo) { return api.post<ChatGrupo>('/chat-grupos', data); },
};