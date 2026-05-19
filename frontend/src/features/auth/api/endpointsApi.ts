import type { LoginRequest, RegisterRequest, AuthResponse, Usuario } from '../types'
import api from '../../../api/client';

export const authApi = {
  login: (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data),
  register: (data: RegisterRequest) => api.post<AuthResponse>('/auth/register', data),
};

export const usuariosApi = {
  getAll: () => api.get<Usuario[]>('/usuarios'),
  getById: (id: number) => api.get<Usuario>(`/usuarios/${id}`),
  me: () => api.get<Usuario>('/usuarios/me'),
  updatePreferences: (data: { easyReadingMode: boolean }) => api.patch<Usuario>('/usuarios/me/preferencias', data),
  search: (q: string) => api.get<Usuario[]>(`/usuarios/search?q=${q}`),
  importCsv: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/usuarios/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};